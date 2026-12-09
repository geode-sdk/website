import type { Handle, HandleFetch } from "@sveltejs/kit/hooks";
import { PUBLIC_API_ENDPOINT } from "$app/env/public";
import { PRIVATE_API_ENDPOINT, PRIVATE_ENDPOINT_ENABLED } from "$app/env/private";
import { resolveClientAddress } from "#lib/server/client-address.ts";

export const handle: Handle = async ({ event, resolve }) => {
    event.locals.clientAddress = resolveClientAddress(
        event.getClientAddress(),
        event.request.headers.get("x-forwarded-for"),
    );

    return resolve(event);
};

export const handleFetch: HandleFetch = async ({ request, fetch }) => {
    if (PUBLIC_API_ENDPOINT === undefined || PRIVATE_API_ENDPOINT === undefined) {
        return fetch(request);
    }

    if (PRIVATE_ENDPOINT_ENABLED == "true" && request.url.startsWith(PUBLIC_API_ENDPOINT)) {
        request = new Request(request.url.replace(PUBLIC_API_ENDPOINT, PRIVATE_API_ENDPOINT), request);
    }

    return fetch(request);
};
