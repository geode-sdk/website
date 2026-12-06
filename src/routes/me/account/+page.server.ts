import { fail, redirect } from "@sveltejs/kit";
import type { Actions } from "./$types.js";
import { IndexError } from "#lib/api/index-repository.js";
import { removeCookieTokens } from "#lib/api/tokens.ts";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

export const actions: Actions = {
    update_self: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "display_name", message: "You are not authenticated" });
        }

        const data = await request.formData();
        const display_name = data.get("display_name");
        if (!display_name || typeof display_name != "string") {
            return fail(400, { action: "display_name", message: "Enter a display name" });
        }

        try {
            await client.updateProfile({ display_name });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "display_name", message: e.message });
            }

            throw e;
        }

        return { action: "display_name", success: true };
    },
    setup_email: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "email", message: "You are not authenticated" });
        }

        const data = await request.formData();
        const email = data.get("email");
        const password = data.get("password");
        const password_confirmation = data.get("password_confirmation");
        if (!email || typeof email != "string" || !password || typeof password != "string") {
            return fail(400, { action: "email", message: "Enter an email and a password" });
        }

        if (password !== password_confirmation) {
            return fail(400, { action: "email", message: "Passwords don't match." });
        }

        try {
            // force: a new request replaces one that's still pending
            await client.startEmailSetup({ email, password, password_confirmation, force: true });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "email", message: e.message });
            }

            throw e;
        }

        return { action: "email", success: true, email };
    },
    change_email: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "email", message: "You are not authenticated" });
        }

        const data = await request.formData();
        const email = data.get("email");
        const password = data.get("password");
        if (!email || typeof email != "string" || !password || typeof password != "string") {
            return fail(400, { action: "email", message: "Enter your new email and your password" });
        }

        try {
            await client.startEmailChange({ email, password, force: true });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "email", message: e.message });
            }

            throw e;
        }

        return { action: "email", success: true, email };
    },
    change_password: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "password", message: "You are not authenticated" });
        }

        const data = await request.formData();
        const current_password = data.get("current_password");
        const password = data.get("password");
        const password_confirmation = data.get("password_confirmation");
        if (
            typeof current_password != "string" ||
            typeof password != "string" ||
            typeof password_confirmation != "string"
        ) {
            return fail(400, { action: "password", message: "Fill in all three fields" });
        }

        if (password !== password_confirmation) {
            return fail(400, { action: "password", message: "Passwords don't match." });
        }

        try {
            await client.changePassword({ current_password, password, password_confirmation });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "password", message: e.message });
            }

            throw e;
        }

        // the index signs the account out everywhere, this session included
        removeCookieTokens(cookies);
        redirect(303, "/login");
    },
    link_github: async ({ cookies, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "github", message: "You are not authenticated" });
        }

        let url: string;
        try {
            url = await client.startGitHubLink();
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "github", message: e.message });
            }

            throw e;
        }

        redirect(303, url, { external: true });
    },
    unlink_github: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { action: "github", message: "You are not authenticated" });
        }

        const data = await request.formData();
        const password = data.get("password");
        if (!password || typeof password != "string") {
            return fail(400, { action: "github", message: "Enter your password" });
        }

        try {
            await client.unlinkGitHub(password);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "github", message: e.message });
            }

            throw e;
        }

        return { action: "github", success: true };
    },
};
