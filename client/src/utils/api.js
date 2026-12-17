// Django, as the SvelteKit server reaches it on the Docker network.
export const DJANGO_ORIGIN = 'http://server:8000';

export async function iapi(endpoint, data){
  return fetch(`/api/v1/${endpoint}`, data)
}

/** Call the Django API from the SvelteKit server. Pass event.fetch, so handleFetch adds the session. */
export async function papi(fetch, endpoint, data) {
  return fetch(`${DJANGO_ORIGIN}/api/v1/${endpoint}`, data)
}
