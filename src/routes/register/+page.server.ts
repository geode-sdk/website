import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

export const load: PageServerLoad = async ({ cookies, fetch }) => {
    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    if (client.wasAuthSuccessful()) {
        redirect(303, "/me");
    }
};

export const actions: Actions = {
    register: async ({ request, fetch, locals }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const data = await request.formData();

        const username = data.get("username");
        if (!username || typeof username != "string") {
            return fail(400, { message: "Enter a username", username: "" });
        }

        const email = data.get("email");
        if (!email || typeof email != "string") {
            return fail(400, { message: "Enter an email address", username });
        }

        const password = data.get("password");
        const confirmation = data.get("confirm-password");
        if (!password || typeof password != "string" || typeof confirmation != "string") {
            return fail(400, { message: "Enter a password", username, email });
        }

        if (password !== confirmation) {
            return fail(400, { message: "Passwords don't match.", username, email });
        }

        try {
            await client.register({ username, email, password, password_confirmation: confirmation });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message, username, email });
            } else {
                return fail(500, { message: "The request failed. Please try again.", username, email });
            }
        }

        return { success: true, username, email };
    },
};
