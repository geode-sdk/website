import { IndexError } from "#lib/api/index-repository.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { secretFromURL, tryCreateAuthenticatedClient } from "#lib/server/index.ts";

const setupToken = secretFromURL("email_setup_token", "/email/setup/verify");

export const load: PageServerLoad = async ({ url, cookies, fetch }) => {
    setupToken.stash(url, cookies);

    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    return { hasToken: setupToken.get(cookies) !== undefined, signedIn: client.wasAuthSuccessful() };
};

export const actions: Actions = {
    verify: async ({ cookies, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "Sign in to the account you're adding this email to, then come back here." });
        }

        const token = setupToken.get(cookies);
        if (!token) {
            return fail(400, { message: "This link is incomplete or has expired. Please try again." });
        }

        try {
            await client.verifyEmailSetup(token);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        setupToken.clear(cookies);
        redirect(303, "/me/account");
    },
};
