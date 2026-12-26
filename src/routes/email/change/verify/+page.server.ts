import { IndexError } from "#lib/api/index-repository.ts";
import { removeCookieTokens } from "#lib/api/tokens.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { secretFromURL, tryCreateAuthenticatedClient } from "#lib/server/index.ts";

const changeToken = secretFromURL("email_change_token", "/email/change/verify");

export const load: PageServerLoad = async ({ url, cookies, fetch }) => {
    changeToken.stash(url, cookies);

    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    return { hasToken: changeToken.get(cookies) !== undefined, signedIn: client.wasAuthSuccessful() };
};

export const actions: Actions = {
    verify: async ({ cookies, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "Sign in to the account whose email you're changing, then come back here." });
        }

        const token = changeToken.get(cookies);
        if (!token) {
            return fail(400, { message: "This link is incomplete or has expired. Please try again." });
        }

        try {
            await client.verifyEmailChange(token);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        changeToken.clear(cookies);
        // the index signs the account out everywhere, this session included
        removeCookieTokens(cookies);
        redirect(303, "/login");
    },
};
