import { IndexClient, IndexError, ModSort } from "#lib/api/index-repository.js";
import { toIntSafe } from "#lib/api/helpers.js";
import type { Actions, PageServerLoad } from "./$types.js";
import { error, fail } from "@sveltejs/kit";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";

export const actions: Actions = {
    modify_user: async ({ cookies, params, request, fetch }) => {
        const id = toIntSafe(params.id);
        if (!id) {
            return fail(404, { message: "Developer not found" });
        }

        const client = await tryCreateAuthenticatedClient(cookies, fetch);

        if (!client.wasAuthSuccessful()) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        const verified = data.has("verified");
        let admin: boolean | undefined = data.has("admin");

        try {
            const self = await client.getSelf();
            if (self.id === id) {
                admin = undefined;
            }

            await client.updateDeveloper(id, { verified, admin });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
};

export const load: PageServerLoad = async ({ params, fetch }) => {
    const id = toIntSafe(params.id);
    if (!id) {
        error(404, "Developer not found");
    }

    const client = new IndexClient({ fetch });

    let developer = undefined;
    try {
        developer = await client.getDeveloper(id);
    } catch (e) {
        if (e instanceof IndexError) {
            error(404, "Developer not found");
        }

        throw e;
    }

    let loadError: IndexError | undefined = undefined;
    let mods = undefined;

    try {
        mods = await client.getMods({
            developer: developer.username,
            sort: ModSort.Downloads,
            per_page: 5,
        });
    } catch (e) {
        if (e instanceof IndexError) {
            loadError = e;
        } else {
            throw e;
        }
    }

    return {
        developer,
        mods,
        error: loadError,
    };
};
