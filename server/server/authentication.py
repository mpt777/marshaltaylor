from rest_framework.authentication import SessionAuthentication as BaseSessionAuthentication


class SessionAuthentication(BaseSessionAuthentication):
    """Session auth that answers 401, not 403, when there is no valid session.

    DRF only uses 401 when the auth class names a WWW-Authenticate scheme. The
    client relies on it to tell "session expired, log in again" (401) apart
    from "logged in but not allowed" (403).
    """

    def authenticate_header(self, request):
        return "Session"
