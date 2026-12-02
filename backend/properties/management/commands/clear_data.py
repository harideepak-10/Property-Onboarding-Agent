"""Delete all business data so the platform starts empty for real client use.

    python manage.py clear_data          # shows what would be deleted
    python manage.py clear_data --yes    # deletes it

Deleted: properties and everything under them (checklists, licences, orders, photos,
listings, guest guides, visits, inspections, expenses, activity), plus buildings,
vendors, agreements, agent runs, emails, compliance items, reminders and notifications.

Kept: user logins and roles, the master supply list and stores, and the 12-step
templates. Those are setup, not data.
"""
from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import models, transaction

APPS = ["properties", "onboarding", "procurement", "agents", "listings", "operations"]
KEEP = {
    "properties.UserProfile",
    "onboarding.StepTemplate", "onboarding.TaskTemplate",
    "procurement.Store", "procurement.MasterItem", "procurement.ItemAlternative",
}


def data_models():
    for label in APPS:
        for m in apps.get_app_config(label).get_models():
            if m._meta.label not in KEEP:
                yield m


class Command(BaseCommand):
    help = "Delete all properties and related data. Keeps logins, master list, stores and step templates."

    def add_arguments(self, parser):
        parser.add_argument("--yes", action="store_true", help="Actually delete (otherwise only counts).")

    def handle(self, yes, **opts):
        counts = {m._meta.label: m.objects.count() for m in data_models()}
        found = {k: v for k, v in counts.items() if v}
        if not found:
            self.stdout.write("Nothing to delete: the platform is already empty.")
            return
        for label, n in sorted(found.items()):
            self.stdout.write(f"  {label}: {n}")
        if not yes:
            self.stdout.write(self.style.WARNING("Dry run. Add --yes to delete these records."))
            return

        files = self._file_names()
        with transaction.atomic():
            Property = apps.get_model("properties", "Property")
            Property.objects.all().delete()  # cascades to almost everything
            for m in data_models():
                m.objects.all().delete()
        removed = self._delete_files(files)
        self.stdout.write(self.style.SUCCESS(
            f"Deleted {sum(found.values())} records and {removed} uploaded files. "
            "Logins, master list, stores and step templates were kept."))

    def _file_names(self):
        names = []
        for m in data_models():
            fields = [f.name for f in m._meta.get_fields() if isinstance(f, models.FileField)]
            for f in fields:
                names += [n for n in m.objects.exclude(**{f: ""}).values_list(f, flat=True) if n]
        return names

    def _delete_files(self, names):
        from django.core.files.storage import default_storage
        removed = 0
        for name in names:
            try:
                if default_storage.exists(name):
                    default_storage.delete(name)
                    removed += 1
            except Exception:  # noqa: BLE001 - a missing or locked file must not stop the cleanup
                pass
        return removed
