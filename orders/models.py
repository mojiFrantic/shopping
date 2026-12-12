from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import F

from catalog.models import Product


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        SHIPPED = "shipped", "Shipped"
        CANCELLED = "cancelled", "Cancelled"

    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING
    )
    full_name = models.CharField(max_length=200)
    email = models.EmailField()
    address = models.TextField()
    total = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    payment_authority = models.CharField(max_length=64, blank=True, db_index=True)
    payment_ref_id = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.pk} ({self.status})"
    
    def cancel(self):
        """Cancel a pending order and return its items to stock."""
        if self.status != self.Status.PENDING:
            return
        for item in self.items.all():
            Product.objects.filter(pk=item.product_id).update(
                stock=F("stock") + item.quantity
            )
        self.status = self.Status.CANCELLED
        self.save(update_fields=["status"])

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1, validators=[MinValueValidator(1)])
    unit_price = models.DecimalField(max_digits=15, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} x {self.product}"
