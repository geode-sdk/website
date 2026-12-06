import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { setCookieTokens } from "#lib/api/tokens.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

export const load: PageServerLoad = async ({ cookies, fetch }) => {
    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    if (client.wasAuthSuccessful()) {
        redirect(303, "/me");
    }
}

export const actions: Actions = {
    login: async ({ cookies, request, fetch, locals }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const data = await request.formData();

        const email = data.get("email");
        if (!email || typeof email != "string") {
            return fail(400, { message: "Enter your email address" });
        }

        const password = data.get("password");
        if (!password || typeof password != "string") {
            return fail(400, { message: "Enter your password" });
        }

        try {
            const tokens = await client.login(email, password);
            setCookieTokens(tokens.access_token, tokens.refresh_token, cookies);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        redirect(303, "/me");
    }
}
