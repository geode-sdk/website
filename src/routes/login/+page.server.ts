import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { setCookieTokens } from "#lib/api/tokens.ts";
import { fail, redirect, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

const MFA_CHALLENGE_COOKIE = "mfa_challenge";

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
            const result = await client.login(email, password);

            if ("mfa_required" in result) {
                // the index lets a challenge live for 5 minutes
                cookies.set(MFA_CHALLENGE_COOKIE, result.challenge, {
                    path: "/login",
                    maxAge: 300,
                    httpOnly: true,
                    secure: true,
                    sameSite: "lax",
                });
                return { mfa: true };
            }

            setCookieTokens(result.access_token, result.refresh_token, cookies);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        redirect(303, "/me");
    },
    mfa: async ({ cookies, request, fetch, locals }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const challenge = cookies.get(MFA_CHALLENGE_COOKIE);
        if (!challenge) {
            return fail(400, { message: "Your sign-in expired. Sign in again." });
        }

        const data = await request.formData();

        const code = data.get("code");
        if (!code || typeof code != "string") {
            return fail(400, { mfa: true, message: "Enter a code" });
        }

        try {
            const tokens = await client.loginMfa(challenge, code.trim());
            setCookieTokens(tokens.access_token, tokens.refresh_token, cookies);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { mfa: true, message: e.message });
            } else {
                return fail(500, { mfa: true, message: "The request failed. Please try again." });
            }
        }

        cookies.delete(MFA_CHALLENGE_COOKIE, { path: "/login" });
        redirect(303, "/me");
    },
}
