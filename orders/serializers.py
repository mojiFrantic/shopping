from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemInputSerializer(serializers.Serializer):
    product = serializers.SlugRelatedField(
        slug_field="slug", queryset=Product.objects.filter(is_active=True)
    )
    quantity = serializers.IntegerField(min_value=1, max_value=100)


class OrderLineSerializer(serializers.ModelSerializer):
    product = serializers.SlugRelatedField(slug_field="slug", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "quantity", "unit_price"]


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemInputSerializer(many=True, write_only=True)
    lines = OrderLineSerializer(source="items", many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "full_name",
            "email",
            "address",
            "items",
            "lines",
            "status",
            "total",
        ]
        read_only_fields = ["id", "status", "total"]

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Order must contain at least one item.")
        slugs = [item["product"].slug for item in items]
        if len(slugs) != len(set(slugs)):
            raise serializers.ValidationError("Duplicate products are not allowed.")
        return items

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("items")
        ids = [item["product"].id for item in items]
        products = {
            p.id: p
            for p in Product.objects.select_for_update()
            .filter(id__in=ids)
            .order_by("id")
        }

        order = Order.objects.create(**validated_data)
        total = Decimal("0")
        for item in items:
            product = products[item["product"].id]
            quantity = item["quantity"]
            if product.stock < quantity:
                raise serializers.ValidationError(
                    {"items": f"Not enough stock for {product.slug}."}
                )
            product.stock -= quantity
            product.save(update_fields=["stock"])
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=product.price,
            )
            total += product.price * quantity

        order.total = total
        order.save(update_fields=["total"])
        return order
