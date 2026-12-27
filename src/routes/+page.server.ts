import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";
import type { ServerDeveloperProfile } from "#lib/api/models/base.js";
import type { ServerStats } from "#lib/api/models/stats.js";

export const load: PageServerLoad = async ({ cookies, fetch }) => {
    const client = await tryCreateAuthenticatedClient(cookies, fetch);
    let self: ServerDeveloperProfile | null = null;
    let stats: ServerStats | null = null;

    try {
        self = await client.getSelf();
    } catch (e) {
        console.error(e);
    }
    try {
        stats = await client.getServerStats();
    } catch (e) {
        console.error(e);
    }

    return { self, stats };
};
