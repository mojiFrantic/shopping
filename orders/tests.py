from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from catalog.models import Product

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

    def test_large_order_total_is_supported(self):
        self.mug.price = Decimal("50000000.00")
        self.mug.save()
        self.payload["items"][0]["quantity"] = 5
        response = self.client.post(self.url, self.payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["total"], "250000000.00")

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
