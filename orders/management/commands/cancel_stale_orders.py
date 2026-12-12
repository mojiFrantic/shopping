from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from orders.models import Order


class Command(BaseCommand):
    help = "Cancel pending orders older than N minutes and restore their stock."

    def add_arguments(self, parser):
        parser.add_argument("--minutes", type=int, default=30)

    def handle(self, *args, **options):
        cutoff = timezone.now() - timedelta(minutes=options["minutes"])
        stale_ids = list(
            Order.objects.filter(
                status=Order.Status.PENDING, created_at__lt=cutoff
            ).values_list("pk", flat=True)
        )

        cancelled = 0
        for pk in stale_ids:
            with transaction.atomic():
                order = (
                    Order.objects.select_for_update(skip_locked=True)
                    .filter(pk=pk, status=Order.Status.PENDING)
                    .first()
                )
                if order is None:
                    continue
                order.cancel()
                cancelled += 1

        self.stdout.write(f"Cancelled {cancelled} stale order(s).")
