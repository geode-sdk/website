import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { setCookieTokens } from "#lib/api/tokens.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { secretFromURL } from "#lib/server/index.ts";

const verifyToken = secretFromURL("register_verify_token", "/register/verify");

export const load: PageServerLoad = async ({ url, cookies }) => {
    verifyToken.stash(url, cookies);

    return { hasToken: verifyToken.get(cookies) !== undefined };
};

export const actions: Actions = {
    verify: async ({ cookies, fetch, locals, request }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const token = verifyToken.get(cookies);
        if (!token) {
            return fail(400, { message: "This link is incomplete or has expired. Please try again." });
        }

        const data = await request.formData();

        const password = data.get("password");
        const confirmation = data.get("confirm-password");
        if (!password || typeof password != "string" || typeof confirmation != "string") {
            return fail(400, { message: "Enter a password" });
        }

        if (password !== confirmation) {
            return fail(400, { message: "Passwords don't match" });
        }

        try {
            const tokens = await client.verifyRegistration({ token, password, password_confirmation: confirmation });
            setCookieTokens(tokens.access_token, tokens.refresh_token, cookies);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        verifyToken.clear(cookies);
        redirect(303, "/me");
    },
};
