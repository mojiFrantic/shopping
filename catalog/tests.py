import tempfile
from decimal import Decimal
from io import BytesIO

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.forms import modelform_factory
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .models import MAX_IMAGE_BYTES, Product, validate_image_size


class ProductAPITests(APITestCase):
    def setUp(self):
        Product.objects.create(name="Mug", slug="mug", price=Decimal("9.99"), stock=5)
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


def make_image(name="photo.PNG"):
    buffer = BytesIO()
    Image.new("RGB", (4, 4), "green").save(buffer, format="PNG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")


class MediaTestCase(APITestCase):
    """Writes uploaded files into a temporary directory that is removed afterwards."""

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        override = override_settings(MEDIA_ROOT=tmp.name)
        override.enable()
        self.addCleanup(override.disable)


class ProductImageAPITests(MediaTestCase):
    def test_product_without_image_returns_null(self):
        Product.objects.create(name="Mug", slug="mug", price=Decimal("1"))
        response = self.client.get(reverse("product-detail", args=["mug"]))
        self.assertIsNone(response.data["image"])

    def test_image_is_a_relative_media_url_with_a_generated_name(self):
        Product.objects.create(
            name="Mug", slug="mug", price=Decimal("1"), image=make_image("Photo.PNG")
        )
        response = self.client.get(reverse("product-detail", args=["mug"]))
        url = response.data["image"]
        self.assertTrue(url.startswith("/media/products/"))
        self.assertTrue(url.endswith(".png"))
        self.assertNotIn("Photo", url)

    def test_list_includes_the_image_field(self):
        Product.objects.create(name="Mug", slug="mug", price=Decimal("1"))
        response = self.client.get(reverse("product-list"))
        self.assertIn("image", response.data["results"][0])


class ProductImageValidationTests(MediaTestCase):
    def form(self, upload):
        form_class = modelform_factory(
            Product, fields=["name", "slug", "price", "image"]
        )
        data = {"name": "X", "slug": "x", "price": "1"}
        return form_class(data, files={"image": upload})

    def test_size_limit_is_enforced(self):
        ok = SimpleUploadedFile("a.png", b"0" * MAX_IMAGE_BYTES)
        validate_image_size(ok)
        too_big = SimpleUploadedFile("a.png", b"0" * (MAX_IMAGE_BYTES + 1))
        with self.assertRaises(ValidationError):
            validate_image_size(too_big)

    def test_valid_image_is_accepted(self):
        self.assertTrue(self.form(make_image()).is_valid())

    def test_file_that_only_claims_to_be_an_image_is_rejected(self):
        form = self.form(SimpleUploadedFile("evil.png", b"not an image"))
        self.assertFalse(form.is_valid())
        self.assertIn("image", form.errors)

    def test_non_image_extensions_are_rejected(self):
        for name in ("notes.txt", "vector.svg"):
            form = self.form(SimpleUploadedFile(name, b"<svg></svg>"))
            self.assertFalse(form.is_valid(), name)
