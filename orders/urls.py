from django.conf import settings
from django.urls import path

from .views import (
    OrderCreateView,
    OrderPayView,
    PaymentCallbackView,
    fake_gateway_page,
)

urlpatterns = [
    path("orders/", OrderCreateView.as_view(), name="order-create"),
    path("orders/<int:pk>/pay/", OrderPayView.as_view(), name="order-pay"),
    path(
        "payments/callback/", PaymentCallbackView.as_view(), name="payment-callback"
    ),
]

if settings.DEBUG:
    urlpatterns.append(
        path("fake-gateway/<str:authority>/", fake_gateway_page, name="fake-gateway")
    )