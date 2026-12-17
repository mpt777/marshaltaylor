import { fail, redirect } from "@sveltejs/kit";
import { clearLogin, setUser } from "$utils/auth";
import { addMessage, Message } from "$scripts/message";
import { papi } from "$utils/api"
import { toJson } from "$utils/form";

// Only same-site paths, so a crafted link can't send users elsewhere after login.
function safeRedirect(event) {
    const redirectTo = event.url.searchParams.get("redirectTo") || "/";
    return redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/";
}

// Django logs the user in and starts the session; handleFetch saves its cookies.
async function startSession(event, endpoint, successMessage) {
    const data = toJson(await event.request.formData());

    const response = await papi(event.fetch, endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    const responseData = await response.json();

    if (!response.ok) {
        return fail(400, {message: responseData?.message || responseData?.detail, errors: responseData?.errors, level: "error"});
    }

    setUser(event, responseData.user);
    addMessage(event.cookies, new Message({message: successMessage}));
    throw redirect(303, safeRedirect(event));
}

export async function loginUser(event) {
    return startSession(event, "auth/login", "Success in logging in!");
}

export async function signupUser(event) {
    return startSession(event, "auth/signup", "Signed Up Successfully!");
}

export async function logoutUser(event) {
    try {
        // Ends the session on the server too, so the old cookie is useless.
        const response = await papi(event.fetch, "auth/logout", { method: "POST" });
        if (!response.ok) {
            // The session is still live on the server; usually CSRF_TRUSTED_ORIGINS is missing the site.
            console.error("Django logout failed:", response.status, await response.text());
        }
    } finally {
        clearLogin(event);
    }
}
