from datetime import timedelta
from decimal import Decimal
from io import StringIO

from django.core.management import call_command
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from catalog.models import Product

from . import gateway
from .models import Order


class OrderCreateAPITests(APITestCase):
    def setUp(self):
        self.mug = Product.objects.create(
            name="Mug", slug="mug", price=Decimal("10.00"), stock=5
        )
        self.url = reverse("order-create")
        self.payload = {
            "full_name": "Ali",
            "email": "ali@example.com",
            "address": "Tehran",
            "items": [{"product": "mug", "quantity": 2}],
        }

    def test_creates_order_with_server_side_total(self):
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["total"], "20.00")
        self.assertEqual(response.data["status"], "pending")
        self.mug.refresh_from_db()
        self.assertEqual(self.mug.stock, 3)

    def test_insufficient_stock_rolls_back_everything(self):
        self.payload["items"][0]["quantity"] = 6
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Order.objects.count(), 0)
        self.mug.refresh_from_db()
        self.assertEqual(self.mug.stock, 5)

    def test_inactive_product_is_rejected(self):
        self.mug.is_active = False
        self.mug.save()
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_empty_items_is_rejected(self):
        self.payload["items"] = []
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_large_order_total_is_supported(self):
        self.mug.price = Decimal("50000000.00")
        self.mug.save()
        self.payload["items"][0]["quantity"] = 5
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["total"], "250000000.00")


class PaymentAPITests(APITestCase):
    def setUp(self):
        self.mug = Product.objects.create(
            name="Mug", slug="mug", price=Decimal("10.00"), stock=5
        )
        response = self.client.post(
            reverse("order-create"),
            {
                "full_name": "Ali",
                "email": "ali@example.com",
                "address": "Tehran",
                "items": [{"product": "mug", "quantity": 2}],
            },
            format="json",
        )
        self.order = Order.objects.get(pk=response.data["id"])

    def start_payment(self):
        response = self.client.post(reverse("order-pay", args=[self.order.pk]))
        self.order.refresh_from_db()
        return response

    def callback(self, status_value="OK"):
        return self.client.get(
            reverse("payment-callback"),
            {"Authority": self.order.payment_authority, "Status": status_value},
        )

    def test_pay_returns_url_and_saves_authority(self):
        response = self.start_payment()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(self.order.payment_authority, response.data["payment_url"])

    def test_successful_payment_marks_order_paid(self):
        self.start_payment()
        gateway.mark_paid(self.order.payment_authority)
        response = self.callback("OK")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.PAID)
        self.assertTrue(self.order.payment_ref_id.startswith("FAKE-"))

    def test_cancelled_payment_restores_stock(self):
        self.start_payment()
        self.callback("NOK")
        self.order.refresh_from_db()
        self.mug.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.CANCELLED)
        self.assertEqual(self.mug.stock, 5)

    def test_forged_ok_status_does_not_mark_order_paid(self):
        self.start_payment()
        self.callback("OK")
        self.order.refresh_from_db()
        self.assertNotEqual(self.order.status, Order.Status.PAID)
        self.assertEqual(self.order.status, Order.Status.CANCELLED)

    def test_callback_is_not_processed_twice(self):
        self.start_payment()
        gateway.mark_paid(self.order.payment_authority)
        self.assertEqual(self.callback("OK").status_code, status.HTTP_200_OK)
        self.assertEqual(self.callback("OK").status_code, status.HTTP_404_NOT_FOUND)

    def test_cannot_pay_for_non_pending_order(self):
        self.order.status = Order.Status.PAID
        self.order.save()
        response = self.client.post(reverse("order-pay", args=[self.order.pk]))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_payment_url_is_relative_path(self):
        response = self.start_payment()
        self.assertTrue(response.data["payment_url"].startswith("/api/fake-gateway/"))


class CancelStaleOrdersTests(APITestCase):
    def setUp(self):
        self.mug = Product.objects.create(
            name="Mug", slug="mug", price=Decimal("10.00"), stock=5
        )
        response = self.client.post(
            reverse("order-create"),
            {
                "full_name": "Ali",
                "email": "ali@example.com",
                "address": "Tehran",
                "items": [{"product": "mug", "quantity": 2}],
            },
            format="json",
        )
        self.order = Order.objects.get(pk=response.data["id"])

    def age_order(self, minutes):
        Order.objects.filter(pk=self.order.pk).update(
            created_at=timezone.now() - timedelta(minutes=minutes)
        )

    def run_command(self):
        call_command("cancel_stale_orders", "--minutes", "30", stdout=StringIO())

    def test_stale_pending_order_is_cancelled_and_stock_restored(self):
        self.age_order(31)
        self.run_command()
        self.order.refresh_from_db()
        self.mug.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.CANCELLED)
        self.assertEqual(self.mug.stock, 5)

    def test_fresh_pending_order_is_untouched(self):
        self.age_order(5)
        self.run_command()
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.PENDING)

    def test_old_paid_order_is_untouched(self):
        Order.objects.filter(pk=self.order.pk).update(status=Order.Status.PAID)
        self.age_order(120)
        self.run_command()
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.PAID)

    def test_running_twice_restores_stock_only_once(self):
        self.age_order(31)
        self.run_command()
        self.run_command()
        self.mug.refresh_from_db()
        self.assertEqual(self.mug.stock, 5)


class FakeGatewayPageTests(APITestCase):
    def test_page_is_hidden_when_debug_is_off(self):
        response = self.client.get(reverse("fake-gateway", args=["abc"]))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    @override_settings(DEBUG=True)
    def test_pay_redirects_to_frontend_callback(self):
        response = self.client.get(
            reverse("fake-gateway", args=["abc"]), {"result": "pay"}
        )
        self.assertEqual(response.status_code, status.HTTP_302_FOUND)
        self.assertEqual(
            response["Location"], "/payment/callback?Authority=abc&Status=OK"
        )

    @override_settings(DEBUG=True)
    def test_cancel_redirects_with_not_ok_status(self):
        response = self.client.get(
            reverse("fake-gateway", args=["abc"]), {"result": "cancel"}
        )
        self.assertEqual(response.status_code, status.HTTP_302_FOUND)
        self.assertEqual(
            response["Location"], "/payment/callback?Authority=abc&Status=NOK"
        )

    @override_settings(DEBUG=True)
    def test_page_renders_pay_and_cancel_links(self):
        response = self.client.get(reverse("fake-gateway", args=["abc"]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertContains(response, "?result=pay")
        self.assertContains(response, "?result=cancel")
