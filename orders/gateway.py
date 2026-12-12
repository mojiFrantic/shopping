import uuid

from django.core.cache import cache
from django.urls import reverse

PAID_KEY = "fake-gateway:paid:{}"


def request_payment(request, amount, description):
    authority = uuid.uuid4().hex
    return authority, reverse("fake-gateway", args=[authority])


def mark_paid(authority):
    cache.set(PAID_KEY.format(authority), True, timeout=60 * 30)


def verify_payment(amount, authority):
    """Return ref_id if the payment succeeded, otherwise None."""
    if cache.get(PAID_KEY.format(authority)):
        return f"FAKE-{authority[:10]}"
    return None
