import type { IndexClient } from "#lib/api/index-repository.js";
import { redis } from "#lib/server/redis.js";
import type { ServerTag } from "#lib/api/models/base.js";
import { FORGE_KINDS, type ServerOidcProvider } from "#lib/api/models/trusted-publisher.js";
import { isForge } from "#lib/forge.js";

export async function getCachedOidcProviders(client: IndexClient): Promise<ServerOidcProvider[]> {
    const cache_key = `oidc_providers:1`;
    if (redis) {
        const cached = await redis.get(cache_key);
        if (cached) {
            return JSON.parse(cached);
        }
    }

    const providers = (await client.getOidcProviders())
        .filter((p) => isForge(p.id))
        .sort((a, b) => FORGE_KINDS.indexOf(a.id) - FORGE_KINDS.indexOf(b.id));

    if (redis) {
        await redis.set(cache_key, JSON.stringify(providers), { EX: 5 * 60 });
    }

    return providers;
}

export async function getCachedTags(client: IndexClient): Promise<ServerTag[]> {
    const cache_key = `listing_tags:2`;
    if (redis) {
        const cached_tags = await redis.get(cache_key);
        if (cached_tags) {
            return JSON.parse(cached_tags);
        }
    }

    const tags = await client.getTags();

    if (redis) {
        // this delay is more arbitrary ig
        await redis.set(cache_key, JSON.stringify(tags), { EX: 5 * 60 });
    }

    return tags;
}
