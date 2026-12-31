import { PUBLIC_API_ENDPOINT } from "$app/env/public";

import type { ServerDeveloper, ServerDeveloperProfile, ServerTag } from "./models/base";
import type { ServerMod, ServerModDeprecation, ServerSimpleMod } from "./models/mod.js";
import type {
    ModStatus,
    ServerModVersion,
    ServerModVersionThread,
    ServerModVersionThreadAttachment,
    ServerModVersionThreadComment,
    ServerModVersionThreadLock,
} from "./models/mod-version.js";
import type { ServerStats } from "./models/stats";
import type { ServerLoaderVersion } from "./models/loader";
import type { Cookies } from "@sveltejs/kit";
import { setCookieTokens } from "#lib/api/tokens.ts";
import type { CreateTrustedPublisherBody, ServerOidcProvider, ServerTrustedPublisher } from "./models/trusted-publisher";

const BASE_URL = PUBLIC_API_ENDPOINT || "https://api.geode-sdk.org";

export interface Paginated<T> {
    data: T[];
    count: number;
}

export class IndexError extends Error {
    constructor(message: string) {
        super(message);

        this.name = "IndexError";
    }
}

export class IndexNotAuthenticated extends IndexError {
    constructor() {
        super("You must be authenticated to perform this action");
        this.name = "IndexNotAuthenticated";
    }
}

export enum ModSort {
    Downloads = "downloads",
    RecentlyUpdated = "recently_updated",
    RecentlyPublished = "recently_published",
    Oldest = "oldest",
    Name = "name",
    NameReverse = "name_reverse",
}

interface BaseRequest<T> {
    error: string;
    payload: T;
}

type BasePaginatedRequest<T> = BaseRequest<Paginated<T>>;

export interface ModSearchParams {
    page?: number;
    developer?: string;
    status?: ModStatus;
    featured?: boolean;
    per_page?: number;
    tags?: string[];
    platforms?: string[];
    query?: string;
    gd?: string;
    sort?: ModSort;
    geode?: string;
}

export interface UpdateModBody {
    featured: boolean;
}
export interface CreateModBody {
    download_link: string;
}

export interface GetModVersionsParams {
    page?: number;
    per_page?: number;
    gd?: string;
    platforms?: string[];
    status?: ModStatus;
}

export interface CreateModVersionBody {
    download_link: string;
}
export interface UpdateModVersionBody {
    status: ModStatus;
    info?: string;
}
export interface GetSelfModsParams {
    status?: ModStatus;
}
export interface DeveloperSearchParams {
    query?: string;
    page?: number;
    per_page?: number;
}
export interface UpdateDeveloperBody {
    verified?: boolean;
}
export interface AddDeveloperBody {
    username: string;
}
export interface ResetPasswordBody {
    token: string;
    password: string;
    password_confirmation: string;
}
export interface RegisterBody {
    username: string;
    email: string;
}
export interface RegisterVerifyBody {
    token: string;
    password: string;
    password_confirmation: string;
}
export interface UpdateProfileBody {
    display_name: string;
}
export interface ChangePasswordBody {
    current_password: string;
    password: string;
    password_confirmation: string;
}
export interface EmailRequestBody {
    email: string;
    password: string;
    /** replace a pending request instead of failing with a conflict */
    force?: boolean;
}
export interface EmailSetupBody {
    email: string;
    password: string;
    password_confirmation: string;
    /** replace a pending request instead of failing with a conflict */
    force?: boolean;
}
export interface DisableTotpBody {
    current_password: string;
    /** a TOTP code or a recovery code */
    code: string;
}
export interface TotpSetup {
    /** base32 setup key */
    secret: string;
    /** otpauth:// url */
    url: string;
}
export interface Tokens {
    access_token: string;
    refresh_token: string;
}
export interface MfaChallenge {
    mfa_required: true;
    challenge: string;
}
export interface ModLogoCacheParams {
    version?: string;
    status?: ModStatus;
}

export enum SetTokensResult {
    SET_FROM_COOKIE,
    REFRESHED,
    UNSET,
}

type GlobalFetch = typeof fetch;

export class IndexClient {
    private token: string | null;
    private refreshToken: string | null;
    private _lastAuthStatus: SetTokensResult | null = null;
    private readonly fetch: typeof fetch;
    private readonly clientAddress: string | null;

    constructor(
        options: { token?: string; refreshToken?: string; fetch?: GlobalFetch; clientAddress?: string } = {},
    ) {
        this.token = options.token ?? null;
        this.refreshToken = options.refreshToken ?? null;
        this.fetch = options.fetch ?? fetch;
        this.clientAddress = options.clientAddress ?? null;
    }

    private forwardedHeaders(): Record<string, string> {
        return this.clientAddress ? { "X-Forwarded-For": this.clientAddress } : {};
    }

    private isSuccess(status: number): boolean {
        return status >= 200 && status < 300;
    }

    private async tryJson<T>(res: Response): Promise<T | null> {
        try {
            return (await res.json()) as T;
        } catch {
            return null;
        }
    }

    private validate<T>(data: BaseRequest<T>) {
        if (data.error) {
            throw new IndexError(data.error);
        }
        return data.payload;
    }

    private async withRetry(callback: () => Promise<Response>): Promise<Response> {
        if (!this.refreshToken) {
            return await callback();
        }

        const firstResponse = await callback();
        if (firstResponse.status === 401) {
            this.token = null;

            if (await this.tryRefreshTokens()) {
                return await callback();
            }
        }

        return firstResponse;
    }

    private throwOnUnauth(response: Response): void {
        if (response.status === 401) {
            throw new IndexNotAuthenticated();
        }
    }

    private async checkAndTryRefreshAuth() {
        if (!this.token && this.refreshToken) {
            await this.tryRefreshTokens();
        }

        if (!this.token) {
            throw new IndexNotAuthenticated();
        }
    }

    lastAuthStatus(): SetTokensResult | null {
        return this._lastAuthStatus;
    }

    wasAuthSuccessful(): boolean {
        return this._lastAuthStatus !== null && this._lastAuthStatus !== SetTokensResult.UNSET;
    }

    getTokens(): { auth: string | null; refresh: string | null } {
        return { auth: this.token, refresh: this.refreshToken };
    }

    wipeTokens(): void {
        this.token = null;
        this.refreshToken = null;
    }

    async trySetTokens(cookies: Cookies): Promise<SetTokensResult> {
        const auth = cookies.get("authtoken");
        const refresh = cookies.get("refreshtoken");
        const oldToken = cookies.get("token");

        if (auth && refresh) {
            this.token = auth;
            this.refreshToken = refresh;
            this._lastAuthStatus = SetTokensResult.SET_FROM_COOKIE;
            return SetTokensResult.SET_FROM_COOKIE;
        }

        if (oldToken) {
            this.token = oldToken;
            this._lastAuthStatus = SetTokensResult.SET_FROM_COOKIE;
            return SetTokensResult.SET_FROM_COOKIE;
        }

        if (!auth && !refresh) {
            this._lastAuthStatus = SetTokensResult.UNSET;
            return SetTokensResult.UNSET;
        }

        if (!auth && refresh) {
            this.token = null;
            this.refreshToken = refresh;

            if (await this.tryRefreshTokens()) {
                setCookieTokens(this.token!, this.refreshToken!, cookies);
                this._lastAuthStatus = SetTokensResult.REFRESHED;
                return SetTokensResult.REFRESHED;
            }
        }

        this._lastAuthStatus = SetTokensResult.UNSET;
        return SetTokensResult.UNSET;
    }

    async login(email: string, password: string): Promise<Tokens | MfaChallenge> {
        const url = new URL(`${BASE_URL}/v1/login`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        if (!this.isSuccess(res.status)) {
            const json = await this.tryJson<BaseRequest<never>>(res);

            throw new IndexError(json?.error ?? 'Failed to login');
        }

        const json: BaseRequest<Tokens | MfaChallenge> = await res.json();
        const validated = this.validate(json);

        if ("mfa_required" in validated) {
            return validated;
        }

        this.token = validated.access_token;
        this.refreshToken = validated.refresh_token;
        return validated;
    }

    async loginMfa(challenge: string, code: string): Promise<Tokens> {
        const url = new URL(`${BASE_URL}/v1/login/mfa`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify({ challenge, code }),
        });

        const json = await this.tryJson<BaseRequest<Tokens>>(res);

        if (!this.isSuccess(res.status) || !json) {
            throw new IndexError(json?.error || "Failed to login");
        }

        const validated = this.validate(json);

        this.token = validated.access_token;
        this.refreshToken = validated.refresh_token;
        return validated;
    }

    async register(body: RegisterBody): Promise<void> {
        const url = new URL(`${BASE_URL}/v1/register`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify(body),
        });

        if (!this.isSuccess(res.status)) {
            const json = await this.tryJson<BaseRequest<never>>(res);

            throw new IndexError(json?.error || "Failed to register");
        }
    }

    async verifyRegistration(body: RegisterVerifyBody): Promise<{ access_token: string; refresh_token: string }> {
        const url = new URL(`${BASE_URL}/v1/register/verify`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify(body),
        });

        const json = await this.tryJson<BaseRequest<{ access_token: string; refresh_token: string }>>(res);

        if (!this.isSuccess(res.status) || !json) {
            throw new IndexError(json?.error || "Failed to confirm your email");
        }

        const validated = this.validate(json);

        this.token = validated.access_token;
        this.refreshToken = validated.refresh_token;
        return validated;
    }

    async forgotPassword(email: string): Promise<void> {
        const url = new URL(`${BASE_URL}/v1/forgot-password`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify({ email }),
        });

        if (!this.isSuccess(res.status)) {
            const json = await this.tryJson<BaseRequest<never>>(res);

            throw new IndexError(json?.error || "Failed to send the reset link");
        }
    }

    async resetPassword(body: ResetPasswordBody): Promise<void> {
        const url = new URL(`${BASE_URL}/v1/reset-password`);

        const res = await this.fetch(url, {
            headers: { "Content-Type": "application/json", ...this.forwardedHeaders() },
            method: "POST",
            body: JSON.stringify(body),
        });

        if (!this.isSuccess(res.status)) {
            const json = await this.tryJson<BaseRequest<never>>(res);

            throw new IndexError(json?.error || "Failed to change your password");
        }
    }

    async startGitHubAuth(): Promise<string> {
        const url = new URL(`${BASE_URL}/v1/login/github/web`);

        const res = await this.fetch(url, {
            headers: {
                "Content-Type": "application/json",
            },
            method: "POST",
        });

        const json: BaseRequest<string> = await res.json();
        return this.validate(json);
    }

    async onGitHubCallback(code: string, state: string): Promise<{ access_token: string; refresh_token: string }> {
        const url = new URL(`${BASE_URL}/v1/login/github/callback`);

        const res = await this.fetch(url, {
            headers: {
                "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ code, state }),
        });

        if (!this.isSuccess(res.status)) {
            // invalid code / state

            throw new IndexError("Couldn't authenticate");
        }

        const json: BaseRequest<{ access_token: string; refresh_token: string }> = await res.json();
        const validated = this.validate(json);

        this.token = validated.access_token;
        this.refreshToken = validated.refresh_token;
        return validated;
    }

    /**
     * @returns true if refreshed successfuly, false otherwise
     */
    async tryRefreshTokens(): Promise<boolean> {
        // No need to refresh them (hopefully)
        if (this.token) {
            return true;
        }

        const refresh = this.refreshToken;
        if (!refresh) {
            return false;
        }

        const url = new URL(`${BASE_URL}/v1/login/refresh`);

        const res = await this.fetch(url, {
            headers: {
                "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify({ refresh_token: refresh }),
        });

        if (!this.isSuccess(res.status)) {
            // Bad refresh token

            this.token = null;
            this.refreshToken = null;
            return false;
        } else {
            const json: BaseRequest<{ access_token: string; refresh_token: string }> = await res.json();
            this.token = json.payload.access_token;
            this.refreshToken = json.payload.refresh_token;

            this._lastAuthStatus = SetTokensResult.REFRESHED;
            return true;
        }
    }

    async getMods(searchParams?: ModSearchParams): Promise<Paginated<ServerMod>> {
        const url = new URL(`${BASE_URL}/v1/mods`);

        if (searchParams?.page != null) {
            const page = searchParams.page;
            url.searchParams.set("page", page.toString());
        }

        if (searchParams?.per_page != null) {
            const limit = searchParams.per_page;
            url.searchParams.set("per_page", limit.toString());
        } else {
            url.searchParams.set("per_page", "20");
        }

        if (searchParams?.developer) {
            url.searchParams.set("developer", searchParams.developer);
        }

        if (searchParams?.status) {
            url.searchParams.set("status", searchParams.status);
        }

        if (searchParams?.featured != null) {
            url.searchParams.set("featured", "true");
        }

        if (searchParams?.tags) {
            url.searchParams.set("tags", searchParams.tags.join(","));
        }

        if (searchParams?.platforms) {
            url.searchParams.set("platforms", searchParams.platforms.join(","));
        }

        if (searchParams?.query) {
            url.searchParams.set("query", searchParams.query);
        }

        if (searchParams?.gd) {
            url.searchParams.set("gd", searchParams.gd);
        }

        if (searchParams?.sort) {
            url.searchParams.set("sort", searchParams.sort);
        }

        const r = await this.withRetry(async () => {
            return await this.fetch(url, {
                headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
            });
        });

        const data: BasePaginatedRequest<ServerMod> = await r.json();

        return this.validate(data);
    }

    async getMod(id: string): Promise<ServerMod> {
        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}`, {
                headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
            });
        });
        const data: BaseRequest<ServerMod> = await r.json();

        return this.validate(data);
    }

    async getModDeprecation(id: string): Promise<ServerModDeprecation[]> {
        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/deprecations`, {
                headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
            });
        });
        const data: BaseRequest<ServerModDeprecation[]> = await r.json();
        return this.validate(data);
    }

    static getModLogo(id: string, params?: ModLogoCacheParams): URL {
        const url = new URL(`${BASE_URL}/v1/mods/${id}/logo`);

        if (params?.version) {
            url.searchParams.append("version", params.version);
        }

        if (params?.status) {
            url.searchParams.append("status", params.status);
        }

        return url;
    }

    async updateMod(id: string, body: UpdateModBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async createMod(body: CreateModBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (r.status >= 400) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async getModVersions(id: string, params?: GetModVersionsParams): Promise<Paginated<ServerModVersion>> {
        const url = new URL(`${BASE_URL}/v1/mods/${id}/versions`);

        if (params?.page != null) {
            const page = params.page;
            url.searchParams.set("page", page.toString());
        }

        if (params?.per_page != null) {
            const limit = params.per_page;
            url.searchParams.set("per_page", limit.toString());
        } else {
            url.searchParams.set("per_page", "20");
        }

        if (params?.gd) {
            url.searchParams.set("gd", params.gd);
        }

        if (params?.platforms) {
            url.searchParams.set("platforms", params.platforms.join(","));
        }

        if (params?.status) {
            url.searchParams.set("status", params.status);
        }

        const r = await this.fetch(
            url,
            this.token
                ? {
                    headers: new Headers({
                        Authorization: `Bearer ${this.token}`,
                    }),
                }
                : undefined,
        );
        const data: BasePaginatedRequest<ServerModVersion> = await r.json();

        return this.validate(data);
    }

    async getModVersion(id: string, version: string): Promise<ServerModVersion> {
        const r = await this.fetch(
            `${BASE_URL}/v1/mods/${id}/versions/${version}`,
            this.token
                ? {
                    headers: new Headers({
                        Authorization: `Bearer ${this.token}`,
                    }),
                }
                : undefined,
        );
        const data = await r.json();

        return this.validate<ServerModVersion>(data);
    }

    async updateModVersion(id: string, version: string, body: UpdateModVersionBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async createModVersion(id: string, body: CreateModVersionBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async getModVersionThread(id: string, version: string): Promise<ServerModVersionThread | null> {
        const r = await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission`, {
            headers: new Headers({
                "Content-Type": "application/json",
            }),
        });

        if (!this.isSuccess(r.status)) {
            if (r.status === 404) {
                return null;
            }

            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        const data = await r.json();
        return this.validate<ServerModVersionThread>(data);
    }

    async getModVersionThreadComments(
        id: string,
        version: string,
        page: number = 1,
        perPage: number = 10,
    ): Promise<Paginated<ServerModVersionThreadComment> | null> {
        const url = new URL(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments`);

        url.searchParams.append("page", page.toString());
        url.searchParams.append("per_page", perPage.toString());

        const r = await this.fetch(url.toString(), {
            headers: new Headers({
                "Content-Type": "application/json",
            }),
        });

        if (!this.isSuccess(r.status)) {
            if (r.status === 404) {
                return null;
            }

            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        const data = await r.json();
        return this.validate<Paginated<ServerModVersionThreadComment>>(data);
    }

    async createComment(
        id: string,
        version: string,
        body: { comment: string },
    ): Promise<ServerModVersionThreadComment> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        const data = await r.json();
        return this.validate<ServerModVersionThreadComment>(data);
    }

    async updateComment(id: string, version: string, commentId: number, body: { comment: string }): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments/${commentId}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async deleteComment(id: string, version: string, commentId: number): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments/${commentId}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
                method: "DELETE",
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async updateSubmission(id: string, version: string, body: { lock: ServerModVersionThreadLock }): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/versions/${version}/submission`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async uploadCommentAttachments(
        id: string,
        version: string,
        commentId: number,
        files: File[],
    ): Promise<ServerModVersionThreadAttachment[]> {
        await this.checkAndTryRefreshAuth();

        const formData = new FormData();
        for (const file of files) {
            // Backend expects the field name "image" even for multiple files.
            formData.append("image", file);
        }

        const r = await this.withRetry(async () => {
            return await this.fetch(
                `${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments/${commentId}/attachments`,
                {
                    // NOTE: do NOT set Content-Type — the browser sets the multipart boundary.
                    headers: new Headers({
                        Authorization: `Bearer ${this.token}`,
                    }),
                    method: "POST",
                    body: formData,
                },
            );
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        const data = await r.json();
        return this.validate<ServerModVersionThreadAttachment[]>(data);
    }

    async deleteCommentAttachment(id: string, version: string, commentId: number, attachmentId: number): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(
                `${BASE_URL}/v1/mods/${id}/versions/${version}/submission/comments/${commentId}/attachments/${attachmentId}`,
                {
                    headers: new Headers({
                        Authorization: `Bearer ${this.token}`,
                    }),
                    method: "DELETE",
                },
            );
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async addDeveloper(id: string, body: AddDeveloperBody) {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/developers`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async removeDeveloper(id: string, username: string) {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/mods/${id}/developers/${username}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
                method: "DELETE",
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async getTags(): Promise<ServerTag[]> {
        const r = await this.fetch(`${BASE_URL}/v1/detailed-tags`);
        const data = await r.json();

        return this.validate<ServerTag[]>(data);
    }

    async getDevelopers(params?: DeveloperSearchParams): Promise<Paginated<ServerDeveloper>> {
        const url = new URL(`${BASE_URL}/v1/developers`);

        if (params?.page != null) {
            const page = params.page;
            url.searchParams.set("page", page.toString());
        }

        if (params?.per_page != null) {
            const limit = params.per_page;
            url.searchParams.set("per_page", limit.toString());
        } else {
            url.searchParams.set("per_page", "20");
        }

        if (params?.query != null) {
            url.searchParams.set("query", params.query);
        }

        const r = await this.fetch(url);
        const data: BasePaginatedRequest<ServerDeveloper> = await r.json();

        return this.validate(data);
    }

    async getDeveloper(id: number): Promise<ServerDeveloper> {
        const r = await this.fetch(`${BASE_URL}/v1/developers/${id}`);
        const data = await r.json();

        return this.validate<ServerDeveloper>(data);
    }

    async updateDeveloper(id: number, body: UpdateDeveloperBody) {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/developers/${id}`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async getSelf(): Promise<ServerDeveloperProfile> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
            });
        });

        this.throwOnUnauth(r);
        const data = await r.json();

        return this.validate<ServerDeveloperProfile>(data);
    }

    async getSelfMods(params?: GetSelfModsParams) {
        await this.checkAndTryRefreshAuth();

        const url = new URL(`${BASE_URL}/v1/me/mods`);
        if (params?.status != null) {
            url.searchParams.set("status", params.status);
        }

        const r = await this.withRetry(async () => {
            return await this.fetch(url, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
            });
        });

        const data = await r.json();

        return this.validate<ServerSimpleMod[]>(data);
    }

    async updateProfile(body: UpdateProfileBody) {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "PUT",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async changePassword(body: ChangePasswordBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/password/change`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async startGitHubLink(): Promise<string> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/github/link`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
                method: "POST",
            });
        });

        const data: BaseRequest<string> = await r.json();
        return this.validate(data);
    }

    async finishGitHubLink(code: string, state: string): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/github/link/callback`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ code, state }),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async unlinkGitHub(password: string): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/github/unlink`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ password }),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async startTotpSetup(current_password: string): Promise<TotpSetup> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/totp/setup`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ current_password }),
            });
        });

        const data: BaseRequest<TotpSetup> = await r.json();
        if (!this.isSuccess(r.status)) {
            throw new IndexError(data.error);
        }

        return this.validate(data);
    }

    async confirmTotpSetup(code: string): Promise<string[]> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/totp/confirm`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ code }),
            });
        });

        const data: BaseRequest<{ recovery_codes: string[] }> = await r.json();
        if (!this.isSuccess(r.status)) {
            throw new IndexError(data.error);
        }

        return this.validate(data).recovery_codes;
    }

    async disableTotp(body: DisableTotpBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/totp/disable`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async refreshRecoveryCodes(code: string): Promise<string[]> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/totp/recovery-codes`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ code }),
            });
        });

        const data: BaseRequest<{ recovery_codes: string[] }> = await r.json();
        if (!this.isSuccess(r.status)) {
            throw new IndexError(data.error);
        }

        return this.validate(data).recovery_codes;
    }

    async startEmailSetup(body: EmailSetupBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/email/setup`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async verifyEmailSetup(requestId: string): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/email/setup/verify`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ request_id: requestId }),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async startEmailChange(body: EmailRequestBody): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/email/change`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify(body),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async verifyEmailChange(requestId: string): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/email/change/verify`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                method: "POST",
                body: JSON.stringify({ request_id: requestId }),
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async deleteToken(): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/token`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
                method: "DELETE",
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        this.token = null;
    }

    async deleteAllTokens(): Promise<void> {
        await this.checkAndTryRefreshAuth();

        const r = await this.withRetry(async () => {
            return await this.fetch(`${BASE_URL}/v1/me/tokens`, {
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                }),
                method: "DELETE",
            });
        });

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }

        this.token = null;
    }

    async getServerStats(): Promise<ServerStats> {
        const r = await this.fetch(`${BASE_URL}/v1/stats`);
        const data = await r.json();
        return this.validate<ServerStats>(data);
    }

    async getLatestLoaderVersion(): Promise<ServerLoaderVersion> {
        const r = await this.fetch(`${BASE_URL}/v1/loader/versions/latest`);
        const data = await r.json();
        return this.validate<ServerLoaderVersion>(data);
    }

    async getTrustedPublishers(id: string): Promise<ServerTrustedPublisher[]> {
        await this.checkAndTryRefreshAuth();
        const r = await this.withRetry(() => 
            this.fetch(`${BASE_URL}/v1/mods/${id}/publishers`, {
                headers: new Headers({ Authorization: `Bearer ${this.token}` }),
            })
        );

        return this.validate<ServerTrustedPublisher[]>(await r.json());
    }

    async createTrustedPublisher(id: string, body: CreateTrustedPublisherBody): Promise<ServerTrustedPublisher> {
        await this.checkAndTryRefreshAuth();
        const r = await this.withRetry(() =>
            this.fetch(`${BASE_URL}/v1/mods/${id}/publishers`, {
                method: "POST",
                headers: new Headers({
                    Authorization: `Bearer ${this.token}`,
                    "Content-Type": "application/json",
                }),
                body: JSON.stringify(body),
            })
        );

        return this.validate<ServerTrustedPublisher>(await r.json());
    }

    async deleteTrustedPublisher(id: string, publisherId: number): Promise<void> {
        await this.checkAndTryRefreshAuth();
        const r = await this.withRetry(() =>
            this.fetch(`${BASE_URL}/v1/mods/${id}/publishers/${publisherId}`, {
                method: "DELETE",
                headers: new Headers({ Authorization: `Bearer ${this.token}` }),
            })
        )

        if (!this.isSuccess(r.status)) {
            const data: BaseRequest<void> = await r.json();
            throw new IndexError(data.error);
        }
    }

    async getOidcProviders(): Promise<ServerOidcProvider[]> {
        const r = await this.fetch(`${BASE_URL}/v1/oidc/providers`);
        const data = await r.json();

        return this.validate<ServerOidcProvider[]>(data);
    }
}
