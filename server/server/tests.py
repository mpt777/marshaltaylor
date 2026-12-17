from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient


class SessionAuthTests(TestCase):
    password = "Sup3r-secret-pw"

    def setUp(self):
        # Like production: unsafe requests from a logged-in session need the CSRF token.
        self.client = APIClient(enforce_csrf_checks=True)
        User.objects.create_user(username="tester", email="t@example.com", password=self.password)

    def login(self):
        return self.client.post("/api/v1/auth/login", {"username": "tester", "password": self.password}, format="json")

    def csrf_headers(self):
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def test_login_starts_a_session(self):
        response = self.login()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["user"], {"username": "tester", "email": "t@example.com"})
        self.assertIn("sessionid", response.cookies)
        self.assertIn("csrftoken", response.cookies)
        self.assertEqual(self.client.get("/api/v1/auth/profile/").json()["username"], "tester")

    def test_bad_password(self):
        response = self.client.post("/api/v1/auth/login", {"username": "tester", "password": "wrong"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertNotIn("sessionid", response.cookies)

    def test_no_session_is_401(self):
        self.assertEqual(self.client.get("/api/v1/auth/profile/").status_code, 401)

    def test_unsafe_request_needs_csrf_token(self):
        self.login()
        body = {"current_password": self.password, "new_password": "An0ther-secret-pw"}
        self.assertEqual(self.client.post("/api/v1/auth/change-password", body, format="json").status_code, 403)
        response = self.client.post("/api/v1/auth/change-password", body, format="json", **self.csrf_headers())
        self.assertEqual(response.status_code, 204)
        # Changing the password keeps the current session.
        self.assertEqual(self.client.get("/api/v1/auth/profile/").status_code, 200)

    def test_logout_ends_the_session(self):
        self.login()
        session_key = self.client.cookies["sessionid"].value
        response = self.client.post("/api/v1/auth/logout", **self.csrf_headers())
        self.assertEqual(response.status_code, 200)
        # The old session is gone on the server, even if someone kept the cookie.
        stale = APIClient()
        stale.cookies["sessionid"] = session_key
        self.assertEqual(stale.get("/api/v1/auth/profile/").status_code, 401)

    def test_signup_logs_in(self):
        response = self.client.post(
            "/api/v1/auth/signup",
            {"username": "new", "email": "n@example.com", "password": self.password, "password1": self.password},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.client.get("/api/v1/auth/profile/").json()["username"], "new")
