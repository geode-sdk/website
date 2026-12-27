import type { PageServerLoad } from "./$types.js";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";
import type { ServerDeveloperProfile } from "#lib/api/models/base.js";
import type { ServerStats } from "#lib/api/models/stats.js";

export const load: PageServerLoad = async ({ cookies, fetch }) => {
    const client = await tryCreateAuthenticatedClient(cookies, fetch);
    let me: ServerDeveloperProfile | null = null;
    let stats: ServerStats | null = null;

    if (client.wasAuthSuccessful()) {
        try {
            me = await client.getSelf();
        } catch (e) {
            console.error(e);
        }
    }

    try {
        stats = await client.getServerStats();
    } catch (e) {
        console.error(e);
    }

    return { self: me, stats };
};
