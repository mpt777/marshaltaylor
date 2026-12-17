from django.contrib.auth import login, logout, update_session_auth_hash
from django.urls import path
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import PasswordChangeSerializer, RegistrationSerializer, UserSerializer
from .utils import get_user


def user_data(user):
    return {"username": user.username, "email": user.email}


class CurrentUser(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(user_data(request.user), status=status.HTTP_200_OK)


class RegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Log the new user straight in, as LoginView does.
            login(request, user)
            return Response({"user": user_data(user), "message": "Registration successful"}, status=status.HTTP_201_CREATED)
        return Response({"message": "There are errors.", "errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data

        password = data.get("password", "")
        email = data.get("email", "")
        username = data.get("username", "")
        if not password or not (email or username):
            return Response({"message": "Credentials missing"}, status=status.HTTP_400_BAD_REQUEST)
        user = get_user(email=email, username=username, password=password)

        if user is not None:
            # Starts the session: the response sets the sessionid and a new csrftoken cookie.
            login(request, user)
            return Response({"message": "Login Success", "user": user_data(user)}, status=status.HTTP_200_OK)
        return Response({"message": "Invalid Credentials"}, status=status.HTTP_401_UNAUTHORIZED)


class LogoutView(APIView):
    # Anyone may log out: an already-expired session should still succeed.
    permission_classes = [AllowAny]

    def post(self, request):
        logout(request)
        return Response({"message": "Successfully Logged out"}, status=status.HTTP_200_OK)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(context={"request": request}, data=request.data)
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        # Changing the password ends every session; keep this one.
        update_session_auth_hash(request, request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


urlpatterns = [
    path("signup", RegistrationView.as_view(), name="signup"),
    path("current", CurrentUser.as_view(), name="current"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("login", LoginView.as_view(), name="login"),
    path("logout", LogoutView.as_view(), name="logout"),
    path("change-password", ChangePasswordView.as_view(), name="change_password"),
]
