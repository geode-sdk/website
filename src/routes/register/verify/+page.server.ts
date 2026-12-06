import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { setCookieTokens } from "#lib/api/tokens.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";

const TOKEN_COOKIE = "register_verify_token";
const COOKIE_PATH = "/register/verify";

// move the token out of the url params, security!!
export const load: PageServerLoad = async ({ url, cookies }) => {
    const token = url.searchParams.get("token");

    if (token) {
        cookies.set(TOKEN_COOKIE, token, {
            path: COOKIE_PATH,
            maxAge: 30 * 60,
            httpOnly: true,
            secure: true,
            sameSite: "lax",
        });

        redirect(303, url.pathname);
    }

    return { hasToken: cookies.get(TOKEN_COOKIE) !== undefined };
};

export const actions: Actions = {
    verify: async ({ cookies, fetch, locals }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const token = cookies.get(TOKEN_COOKIE);
        if (!token) {
            return fail(400, { message: "This link is incomplete or has expired. Please try again." });
        }

        try {
            const tokens = await client.verifyRegistration(token);
            setCookieTokens(tokens.access_token, tokens.refresh_token, cookies);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        cookies.delete(TOKEN_COOKIE, { path: COOKIE_PATH });
        redirect(303, "/me");
    },
};
