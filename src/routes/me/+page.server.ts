import { fail, redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types.js";
import { IndexError, IndexNotAuthenticated, ModSort } from "#lib/api/index-repository.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

export const actions: Actions = {
    upload_mod: async ({ cookies, request, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        const download_link = data.get("download_link");
        if (!download_link || typeof download_link != "string" || !URL.canParse(download_link)) {
            return fail(400, { message: "Download link is invalid" });
        }

        const kind = data.get("kind") === "update" ? "update" : "new";
        const mod_id = data.get("mod_id");
        if (kind === "update" && (!mod_id || typeof mod_id != "string")) {
            return fail(400, { message: "Choose the mod to update" });
        }

        try {
            if (kind == "update") {
                await client.createModVersion(mod_id as string, { download_link });
            } else {
                await client.createMod({ download_link });
            }
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }

            throw e;
        }

        return { success: true, kind };
    },
    logout: async ({ cookies, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "You are not authenticated" });
        }

        try {
            await client.deleteToken();
        } catch (e) {
            if (e instanceof IndexNotAuthenticated) {
                return redirect(302, "/");
            }

            if (e instanceof IndexError) {
                return fail(400, { cause: e.message });
            }

            throw e;
        }

        cookies.delete("authtoken", { path: "/" });
        cookies.delete("refreshtoken", { path: "/" });
        cookies.delete("cached_profile", { path: "/" });

        return redirect(302, "/");
    },
    logout_all: async ({ cookies, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "You are not authenticated" });
        }

        try {
            await client.deleteAllTokens();
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { cause: e.message });
            }

            throw e;
        }

        cookies.delete("authtoken", { path: "/" });
        cookies.delete("refreshtoken", { path: "/" });
        cookies.delete("cached_profile", { path: "/" });

        return redirect(302, "/");
    },
};

export const load: PageServerLoad = async ({ cookies, fetch, parent }) => {
    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    if (!client.wasAuthSuccessful()) {
        return redirect(302, "/login");
    }

    const { self } = await parent();

    try {
        const [accepted, pending, rejected] = await Promise.all([
            client.getMods({
                developer: self.username,
                status: "accepted",
                sort: ModSort.RecentlyUpdated,
                per_page: 100,
            }),
            client.getMods({
                developer: self.username,
                status: "pending",
                sort: ModSort.RecentlyUpdated,
                per_page: 100,
            }),
            client.getSelfMods({ status: "rejected" }),
        ]);

        return { mods: { accepted: accepted.data, pending: pending.data, rejected } };
    } catch (e) {
        return redirect(302, "/login");
    }
};
