import { addMessage, Message } from "$scripts/message";
import { papi } from "$utils/api";
import { redirect } from "@sveltejs/kit";

export async function load({ locals, fetch, cookies }) {
  if (!locals.user) {
    addMessage(cookies, new Message({message: "Please Login"}));
    throw redirect(307, "/login")
  }

  const profile = await(await papi(fetch, `auth/profile/`, {method: "GET"})).json();

  return { profile };
}
