from django.contrib.auth.models import User


def get_user(username="", email="", password=""):
    user = None
    if username:
        user = User.objects.filter(username=username).first() or user
    if email:
        user = User.objects.filter(email=email).first() or user
    if user and user.check_password(password):
        return user
    return None
