from decimal import Decimal

from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Product


class ProductAPITests(APITestCase):
    def setUp(self):
        Product.objects.create(
            name="Mug", slug="mug", price=Decimal("9.99"), stock=5
        )
        Product.objects.create(
            name="Old Mug", slug="old-mug", price=Decimal("4.99"), is_active=False
        )

    def test_list_shows_only_active_products(self):
        response = self.client.get(reverse("product-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        slugs = [p["slug"] for p in response.data["results"]]
        self.assertEqual(slugs, ["mug"])

    def test_detail_by_slug(self):
        response = self.client.get(reverse("product-detail", args=["mug"]))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], "Mug")

    def test_inactive_product_detail_returns_404(self):
        response = self.client.get(reverse("product-detail", args=["old-mug"]))
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_product_list_is_read_only(self):
        response = self.client.post(reverse("product-list"), {"name": "X"})
        self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)