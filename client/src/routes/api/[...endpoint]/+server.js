import { DJANGO_ORIGIN } from "$utils/api";

// Passes browser requests under /api/ on to Django. handleFetch adds the
// session; the session cookies themselves are kept from the browser.
async function proxy({ request, params, url, fetch }) {
  const response = await fetch(`${DJANGO_ORIGIN}/api/${params.endpoint}${url.search}`, {
    method: request.method,
    headers: { "Content-Type": request.headers.get("Content-Type") || "application/json" },
    body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
  });

  const headers = new Headers(response.headers);
  headers.delete("set-cookie");
  return new Response(response.body, { status: response.status, headers });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
