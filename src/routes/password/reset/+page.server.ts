import { IndexClient, IndexError } from "#lib/api/index-repository.ts";
import { fail, type Actions } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types.js";
import { secretFromURL } from "#lib/server/index.ts";

const resetToken = secretFromURL("password_reset_token", "/password/reset");

export const load: PageServerLoad = async ({ url, cookies }) => {
    resetToken.stash(url, cookies);

    return { hasToken: resetToken.get(cookies) !== undefined };
};

export const actions: Actions = {
    reset: async ({ cookies, request, fetch, locals }) => {
        const client = new IndexClient({ fetch, clientAddress: locals.clientAddress });

        const token = resetToken.get(cookies);
        if (!token) {
            return fail(400, { message: "This link is incomplete or has expired. Request a new one." });
        }

        const data = await request.formData();

        const password = data.get("password");
        const confirmation = data.get("confirm-password");
        if (!password || typeof password != "string" || typeof confirmation != "string") {
            return fail(400, { message: "Enter a new password" });
        }

        if (password !== confirmation) {
            return fail(400, { message: "Passwords don't match." });
        }

        try {
            await client.resetPassword({ token, password, password_confirmation: confirmation });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            } else {
                return fail(500, { message: "The request failed. Please try again." });
            }
        }

        resetToken.clear(cookies);
        return { success: true };
    },
};
