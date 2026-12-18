from decimal import Decimal

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Product


class ProductOrderingTests(APITestCase):
    def test_pages_stay_consistent_when_timestamps_tie(self):
        for i in range(21):
            Product.objects.create(name=f"P{i}", slug=f"p-{i}", price=Decimal("1"))
        Product.objects.update(created_at=timezone.now())
        url = reverse("product-list")
        first = self.client.get(url).data["results"]
        second = self.client.get(url, {"page": 2}).data["results"]
        slugs = [product["slug"] for product in first + second]
        self.assertEqual(slugs, [f"p-{i}" for i in range(20, -1, -1)])
