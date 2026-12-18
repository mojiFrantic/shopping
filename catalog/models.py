import uuid
from decimal import Decimal
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models

MAX_IMAGE_BYTES = 2 * 1024 * 1024


def product_image_path(instance, filename):
    """Store uploads under a random name; never trust the uploaded file name."""
    return f"products/{uuid.uuid4().hex}{Path(filename).suffix.lower()}"


def validate_image_size(file):
    if file.size > MAX_IMAGE_BYTES:
        raise ValidationError("Image must be 2 MB or smaller.")


class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(
        max_digits=15, decimal_places=2, validators=[MinValueValidator(Decimal("0"))]
    )
    stock = models.PositiveIntegerField(default=0)
    image = models.ImageField(
        upload_to=product_image_path,
        blank=True,
        validators=[validate_image_size],
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.name
