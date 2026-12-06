import type { HandleFetch } from "@sveltejs/kit/hooks";
import { PUBLIC_API_ENDPOINT } from "$app/env/public";
import { PRIVATE_API_ENDPOINT, PRIVATE_ENDPOINT_ENABLED } from "$app/env/private";

export const handleFetch: HandleFetch = async ({ request, fetch }) => {
    if (PUBLIC_API_ENDPOINT === undefined || PRIVATE_API_ENDPOINT === undefined) {
        return fetch(request);
    }

    if (PRIVATE_ENDPOINT_ENABLED == "true" && request.url.startsWith(PUBLIC_API_ENDPOINT)) {
        request = new Request(request.url.replace(PUBLIC_API_ENDPOINT, PRIVATE_API_ENDPOINT), request);
    }

    return fetch(request);
};
