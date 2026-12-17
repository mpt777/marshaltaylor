import { logoutUser } from "$scripts/auth";
import { Message, addMessage } from "$scripts/message";
import { redirect } from '@sveltejs/kit';

export const actions = {
    default: async (event) => {
        await logoutUser(event);
        addMessage(event.cookies, new Message({message: "Logged out Successfully!"}));
        throw redirect(303, "/");
    }
};
