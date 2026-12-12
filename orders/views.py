from django.conf import settings
from django.db import transaction
from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404, redirect
from django.utils.html import format_html
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from . import gateway
from .models import Order
from .serializers import OrderCreateSerializer


class OrderCreateView(generics.CreateAPIView):
    serializer_class = OrderCreateSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []


class OrderPayView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk, status=Order.Status.PENDING)
        authority, payment_url = gateway.request_payment(
            request, amount=order.total, description=f"Order #{order.pk}"
        )
        order.payment_authority = authority
        order.save(update_fields=["payment_authority"])
        return Response({"payment_url": payment_url})


class PaymentCallbackView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        authority = request.query_params.get("Authority", "")
        if not authority:
            return Response({"detail": "Missing Authority."}, status=400)

        with transaction.atomic():
            order = get_object_or_404(
                Order.objects.select_for_update(),
                payment_authority=authority,
                status=Order.Status.PENDING,
            )
            ref_id = None
            if request.query_params.get("Status") == "OK":
                ref_id = gateway.verify_payment(order.total, authority)

            if ref_id is None:
                order.cancel()
            else:
                order.status = Order.Status.PAID
                order.payment_ref_id = ref_id
                order.save(update_fields=["status", "payment_ref_id"])

        return Response({"status": order.status, "ref_id": order.payment_ref_id})


def fake_gateway_page(request, authority):
    if not settings.DEBUG:
        raise Http404
    callback = "/payment/callback"
    result = request.GET.get("result")
    if result == "pay":
        gateway.mark_paid(authority)
        return redirect(f"{callback}?Authority={authority}&Status=OK")
    if result == "cancel":
        return redirect(f"{callback}?Authority={authority}&Status=NOK")
    return HttpResponse(
        format_html(
            "<h1>Fake Gateway</h1>"
            '<a href="?result=pay">Pay</a> | <a href="?result=cancel">Cancel</a>'
        )
    )
