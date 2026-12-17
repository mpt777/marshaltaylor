// Django's session lives in two of its cookies, which the SvelteKit server
// keeps for the browser (httpOnly, so page scripts never see them) and sends on
// to Django in handleFetch (src/hooks.server.js).
export const DJANGO_COOKIES = ['sessionid', 'csrftoken'];

const MAX_AGE = 60 * 60 * 24 * 14; // 2 weeks, Django's SESSION_COOKIE_AGE

const cookieOptions = {
    httpOnly: true,
    path: '/',
    secure: true,
    sameSite: 'lax',
    maxAge: MAX_AGE,
};

export function setDjangoCookie(cookies, name, value) {
    cookies.set(name, value, cookieOptions);
}

export function deleteDjangoCookies(cookies) {
    for (const name of DJANGO_COOKIES) {
        cookies.delete(name, { path: '/' });
    }
}

/** The Cookie header to send to Django: its own cookies and nothing else. */
export function djangoCookieHeader(cookies) {
    return DJANGO_COOKIES
        .filter((name) => cookies.get(name))
        .map((name) => `${name}=${cookies.get(name)}`)
        .join('; ');
}

export function setUser(event, user) {
    event.locals.user = user;
    event.cookies.set('User', JSON.stringify(user), cookieOptions);
}

export function getUser(cookies) {
    // No session means not logged in, whatever the User cookie says.
    if (!cookies.get('sessionid')) return undefined;
    try {
        return JSON.parse(cookies.get('User'));
    } catch {
        return undefined;
    }
}

export function deleteUser(event) {
    event.locals.user = undefined;
    event.cookies.delete('User', { path: '/' });
}

/** Forget the login on this side. Call Django's logout too to end the session there. */
export function clearLogin(event) {
    deleteDjangoCookies(event.cookies);
    deleteUser(event);
}
