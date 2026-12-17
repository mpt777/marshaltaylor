from django.urls import path

from main import views

urlpatterns = [
    path("health/", views.health, name="health"),
]
