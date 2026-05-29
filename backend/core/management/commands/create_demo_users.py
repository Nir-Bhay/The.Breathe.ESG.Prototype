from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Tenant

User = get_user_model()

class Command(BaseCommand):
    help = "Creates a demo Tenant and three users with Admin, Analyst, and Viewer roles."

    def handle(self, *args, **options):
        # 1. Create or get Demo Tenant
        tenant, created = Tenant.objects.get_or_create(
            name="Breathe ESG Demo Inc",
            defaults={
                "industry": "Technology",
                "reporting_year": 2026,
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f"Created Tenant: {tenant.name}"))
        else:
            self.stdout.write(self.style.WARNING(f"Tenant {tenant.name} already exists."))

        # 2. Define users to create
        users_to_create = [
            {
                "username": "admin_demo",
                "email": "admin@breatheesg.com",
                "role": "ADMIN",
                "password": "DemoAdmin2026!",
                "is_staff": True,
            },
            {
                "username": "analyst_demo",
                "email": "analyst@breatheesg.com",
                "role": "ANALYST",
                "password": "DemoAnalyst2026!",
                "is_staff": False,
            },
            {
                "username": "viewer_demo",
                "email": "viewer@breatheesg.com",
                "role": "VIEWER",
                "password": "DemoViewer2026!",
                "is_staff": False,
            },
        ]

        # 3. Create users
        for u_data in users_to_create:
            user, u_created = User.objects.get_or_create(
                username=u_data["username"],
                defaults={
                    "email": u_data["email"],
                    "tenant": tenant,
                    "role": u_data["role"],
                    "is_staff": u_data["is_staff"],
                }
            )
            if u_created:
                user.set_password(u_data["password"])
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created User: {user.username} with role {user.role}"))
            else:
                self.stdout.write(self.style.WARNING(f"User {user.username} already exists."))

        # 4. Create Django global superuser
        superuser, su_created = User.objects.get_or_create(
            username="superuser_demo",
            defaults={
                "email": "superuser@breatheesg.com",
                "is_staff": True,
                "is_superuser": True,
                "role": "ADMIN",
            }
        )
        if su_created:
            superuser.set_password("DemoSuperuser2026!")
            superuser.save()
            self.stdout.write(self.style.SUCCESS("Created global superuser: superuser_demo"))
        else:
            self.stdout.write(self.style.WARNING("Global superuser superuser_demo already exists."))

        self.stdout.write(self.style.SUCCESS("Demo environment seed completed!"))
