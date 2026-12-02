from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase

from agents.models import Building
from onboarding.models import PropertyTask, StepTemplate
from operations.models import Vendor
from procurement.models import MasterItem
from properties.models import Property


class ClearDataTests(TestCase):
    def setUp(self):
        call_command("seed_demo", stdout=StringIO())

    def test_dry_run_deletes_nothing(self):
        n = Property.objects.count()
        out = StringIO()
        call_command("clear_data", stdout=out)
        self.assertEqual(Property.objects.count(), n)
        self.assertIn("Dry run", out.getvalue())

    def test_yes_empties_data_and_keeps_setup(self):
        items, steps = MasterItem.objects.count(), StepTemplate.objects.count()
        call_command("clear_data", "--yes", stdout=StringIO())
        self.assertEqual(Property.objects.count(), 0)
        self.assertEqual(PropertyTask.objects.count(), 0)
        self.assertEqual(Building.objects.count(), 0)
        self.assertEqual(Vendor.objects.count(), 0)
        self.assertEqual(MasterItem.objects.count(), items)
        self.assertEqual(StepTemplate.objects.count(), steps)
        self.assertTrue(get_user_model().objects.filter(username="ops").exists())
        out = StringIO()
        call_command("clear_data", stdout=out)
        self.assertIn("already empty", out.getvalue())
