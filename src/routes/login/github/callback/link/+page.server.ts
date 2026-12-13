import { IndexError } from "#lib/api/index-repository.ts";
import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

// GitHub sends the user back here after they approve (or cancel) linking their account
export const load: PageServerLoad = async ({ url, cookies, fetch }) => {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");

    if (!code || !state) {
        return { message: "GitHub wasn't linked. You can try again from your account settings." };
    }

    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    if (!client.wasAuthSuccessful()) {
        return { message: "You were signed out before GitHub could be linked. Sign in and try again." };
    }

    try {
        await client.finishGitHubLink(code, state);
    } catch (e) {
        if (e instanceof IndexError) {
            return { message: e.message };
        }

        throw e;
    }

    redirect(303, "/me/account");
};
