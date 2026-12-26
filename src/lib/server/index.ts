import { redirect, type Cookies } from "@sveltejs/kit";
import { IndexClient } from "#lib/api/index-repository.ts";

type GlobalFetch = typeof fetch;

export const tryCreateAuthenticatedClient = async (cookies: Cookies, fetch: GlobalFetch): Promise<IndexClient> => {
    const client = new IndexClient({ fetch });
    await client.trySetTokens(cookies);

    return client;
};

/**
 * @param cookieName where the secret is kept once it leaves the URL
 * @param path the page the cookie is limited to
 * @param param the query parameter carrying the secret
 */
export const secretFromURL = (cookieName: string, path: string, param: string = "token") => ({
    stash(url: URL, cookies: Cookies): void {
        const token = url.searchParams.get(param);
        if (!token) {
            return;
        }

        cookies.set(cookieName, token, {
            path,
            maxAge: 30 * 60,
            httpOnly: true,
            secure: true,
            sameSite: "lax",
        });

        const clean = new URL(url);
        clean.searchParams.delete(param);
        redirect(303, clean.pathname + clean.search);
    },

    get(cookies: Cookies): string | undefined {
        return cookies.get(cookieName);
    },

    clear(cookies: Cookies): void {
        cookies.delete(cookieName, { path });
    },
});
