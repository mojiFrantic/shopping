from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["id", "name", "slug", "description", "price", "stock", "image"]

    def get_image(self, obj):
        # A relative URL keeps working behind proxies and on any host name.
        return obj.image.url if obj.image else None
