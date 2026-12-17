import { DJANGO_ORIGIN } from '$utils/api';
import { clearLogin, djangoCookieHeader, DJANGO_COOKIES, getUser, setDjangoCookie } from '$utils/auth';
import { addMessage, Message } from '$scripts/message';
import { redirect } from '@sveltejs/kit';

export async function handle({ event, resolve }) {
  event.locals.user = getUser(event.cookies);

  if (event.url.pathname.startsWith("/profile") && !event.locals.user) {
    throw redirect(303, "/");
  }

  return await resolve(event);
}

/**
 * Carries the browser's Django session to Django and back.
 *
 * Only requests to Django get the session cookie and CSRF token, so they never
 * leak to other hosts. SvelteKit also sends the site's own address as Origin,
 * which Django's CSRF check needs to find in CSRF_TRUSTED_ORIGINS.
 * Whatever cookies Django sets (a new session on login, a
 * rotated CSRF token, an emptied session on logout) are saved for the browser.
 */
export async function handleFetch({ request, fetch, event }) {
  if (new URL(request.url).origin !== DJANGO_ORIGIN) {
    return fetch(request);
  }

  const cookie = djangoCookieHeader(event.cookies);
  if (cookie) request.headers.set('cookie', cookie);
  const csrftoken = event.cookies.get('csrftoken');
  if (csrftoken) request.headers.set('X-CSRFToken', csrftoken);

  const response = await fetch(request);

  for (const header of response.headers.getSetCookie()) {
    const [pair, ...attributes] = header.split(';');
    const index = pair.indexOf('=');
    const name = pair.slice(0, index).trim();
    const value = pair.slice(index + 1).trim();
    if (!DJANGO_COOKIES.includes(name)) continue;

    const expired = !value || attributes.some((a) => a.trim().toLowerCase() === 'max-age=0');
    if (expired) {
      event.cookies.delete(name, { path: '/' });
    } else {
      setDjangoCookie(event.cookies, name, value);
    }
  }

  // A 401 marked "Session" means Django has no valid session (it expired, or
  // it was ended elsewhere). A wrong password is a 401 without the mark, and
  // 403 means logged in but not allowed.
  const sessionGone = response.status === 401 && response.headers.get('www-authenticate') === 'Session';
  if (sessionGone && cookie.includes('sessionid=')) {
    clearLogin(event);
    addMessage(event.cookies, new Message({ message: "Your session expired. Please log in again." }));
    throw redirect(303, `/login?redirectTo=${encodeURIComponent(event.url.pathname)}`);
  }

  return response;
}
