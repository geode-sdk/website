import {
    IndexError,
    IndexClient,
    type Paginated,
    type GetModVersionsParams,
    SetTokensResult,
} from "#lib/api/index-repository.js";
import { getCachedOidcProviders, getCachedTags } from "#lib/server/cache.js";
import { toIntSafe } from "#lib/api/helpers.js";
import type { ServerTag } from "#lib/api/models/base.js";
import type { ModStatus, ServerModVersion, ServerModVersionThreadComment } from "#lib/api/models/mod-version.js";
import type { Actions, PageServerLoad } from "./$types.js";
import { error, fail } from "@sveltejs/kit";
import type { ServerMod, ServerModDeprecation } from "#lib/api/models/mod.ts";
import { tryCreateAuthenticatedClient } from "#lib/server/index.ts";
import {
    type ServerOidcProvider,
    type ServerTrustedPublisher,
} from "#lib/api/models/trusted-publisher.js";
import { isForge, parseForgeUrl } from "#lib/forge.js";

export const actions: Actions = {
    update_mod_version: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = new IndexClient({ fetch });

        if ((await client.trySetTokens(cookies)) === SetTokensResult.UNSET) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();
        const status = data.get("status") as ModStatus;
        if (!status || typeof status != "string") {
            return fail(400, { message: "invalid status" });
        }

        const version = data.get("mod_version");
        if (!version || typeof version != "string") {
            return fail(400, { message: "missing version" });
        }

        const info = (data.get("info") as string | null) ?? undefined;

        try {
            await client.updateModVersion(id, version, { status, info });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
    update_mod: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = new IndexClient({ fetch });

        if ((await client.trySetTokens(cookies)) === SetTokensResult.UNSET) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        // checkbox are "on" if true, otherwise not present
        const featured = data.has("featured");

        try {
            await client.updateMod(id, { featured });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
    create_version: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = new IndexClient({ fetch });

        if ((await client.trySetTokens(cookies)) === SetTokensResult.UNSET) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        const download_link = data.get("download_link");
        if (!download_link || typeof download_link != "string") {
            return fail(400, { message: "invalid download_link" });
        }

        try {
            await client.createModVersion(id, { download_link });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
    add_developer: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = new IndexClient({ fetch });

        if ((await client.trySetTokens(cookies)) === SetTokensResult.UNSET) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        const developer = data.get("developer");
        if (!developer || typeof developer != "string") {
            return fail(400, { message: "invalid developer" });
        }

        try {
            await client.addDeveloper(id, { username: developer });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
    remove_developer: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = new IndexClient({ fetch });

        if ((await client.trySetTokens(cookies)) === SetTokensResult.UNSET) {
            return fail(401, { message: "You are not authenticated" });
        }

        const data = await request.formData();

        const developer = data.get("developer");
        if (!developer || typeof developer != "string") {
            return fail(400, { message: "invalid developer" });
        }

        try {
            await client.removeDeveloper(id, developer);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { message: e.message });
            }
        }

        return { success: true };
    },
    comment: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "comment", error: "You need to be authenticated to comment" });
        }

        const data = await request.formData();

        const version = data.get("version");
        if (!version || typeof version != "string") {
            return fail(400, { action: "comment", error: "missing version" });
        }

        const comment = data.get("comment");
        if (!comment || typeof comment != "string" || comment.trim().length === 0) {
            return fail(400, { action: "comment", error: "Comment cannot be empty" });
        }

        const files = data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

        let created;
        try {
            created = await client.createComment(id, version, { comment });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "comment", error: e.message });
            }
            throw e;
        }

        if (files.length > 0) {
            try {
                await client.uploadCommentAttachments(id, version, created.id, files);
            } catch (e) {
                const msg = e instanceof IndexError ? e.message : "unknown error";
                return {
                    action: "comment",
                    success: true,
                    attachmentError: `Comment posted, but attachments failed: ${msg}`,
                };
            }
        }

        return { action: "comment", success: true };
    },
    edit_comment: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "edit_comment", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const version = data.get("version");
        const commentIdRaw = data.get("comment_id") as string | null;
        const comment = data.get("comment");

        if (!version || typeof version != "string") {
            return fail(400, { action: "edit_comment", error: "missing version" });
        }
        const commentId = toIntSafe(commentIdRaw);
        if (commentId == null) {
            return fail(400, { action: "edit_comment", error: "invalid comment id" });
        }
        if (!comment || typeof comment != "string" || comment.trim().length === 0) {
            return fail(400, { action: "edit_comment", error: "Comment cannot be empty", comment_id: commentId });
        }

        try {
            await client.updateComment(id, version, commentId, { comment });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "edit_comment", error: e.message, comment_id: commentId });
            }
            throw e;
        }

        return { action: "edit_comment", success: true, comment_id: commentId };
    },
    delete_comment: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "delete_comment", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const version = data.get("version");
        const commentId = toIntSafe(data.get("comment_id") as string | null);

        if (!version || typeof version != "string") {
            return fail(400, { action: "delete_comment", error: "missing version" });
        }
        if (commentId == null) {
            return fail(400, { action: "delete_comment", error: "invalid comment id" });
        }

        try {
            await client.deleteComment(id, version, commentId);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "delete_comment", error: e.message, comment_id: commentId });
            }
            throw e;
        }

        return { action: "delete_comment", success: true, comment_id: commentId };
    },
    update_lock: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "update_lock", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const version = data.get("version");
        const lock = data.get("lock");

        if (!version || typeof version != "string") {
            return fail(400, { action: "update_lock", error: "missing version" });
        }
        if (lock !== "none" && lock !== "internal" && lock !== "locked") {
            return fail(400, { action: "update_lock", error: "invalid lock value" });
        }

        try {
            await client.updateSubmission(id, version, { lock });
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "update_lock", error: e.message });
            }
            throw e;
        }

        return { action: "update_lock", success: true };
    },
    add_attachment: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "add_attachment", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const version = data.get("version");
        const commentId = toIntSafe(data.get("comment_id") as string | null);
        const files = data.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

        if (!version || typeof version != "string") {
            return fail(400, { action: "add_attachment", error: "missing version" });
        }
        if (commentId == null) {
            return fail(400, { action: "add_attachment", error: "invalid comment id" });
        }
        if (files.length === 0) {
            return fail(400, { action: "add_attachment", error: "No files selected", comment_id: commentId });
        }

        try {
            await client.uploadCommentAttachments(id, version, commentId, files);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "add_attachment", error: e.message, comment_id: commentId });
            }
            throw e;
        }

        return { action: "add_attachment", success: true, comment_id: commentId };
    },
    delete_attachment: async ({ cookies, request, params, fetch }) => {
        const id = params.id;

        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        const authStatus = client.lastAuthStatus();

        if (authStatus === SetTokensResult.UNSET) {
            return fail(401, { action: "delete_attachment", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const version = data.get("version");
        const commentId = toIntSafe(data.get("comment_id") as string | null);
        const attachmentId = toIntSafe(data.get("attachment_id") as string | null);

        if (!version || typeof version != "string") {
            return fail(400, { action: "delete_attachment", error: "missing version" });
        }
        if (commentId == null || attachmentId == null) {
            return fail(400, { action: "delete_attachment", error: "invalid id" });
        }

        try {
            await client.deleteCommentAttachment(id, version, commentId, attachmentId);
        } catch (e) {
            if (e instanceof IndexError) {
                return fail(400, { action: "delete_attachment", error: e.message, comment_id: commentId });
            }
            throw e;
        }

        return { action: "delete_attachment", success: true, comment_id: commentId };
    },
    add_publisher: async ({ cookies, request, params, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        if (client.lastAuthStatus() === SetTokensResult.UNSET) {
            return fail(401, { action: "add_publisher", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const field = (name: string) => {
            const value = data.get(name);
            return typeof value === "string" ? value.trim() : "";
        };

        const provider = field("provider");
        const rawRepository = field("repository");
        const rawWorkflowPath = field("workflow_path");
        const rawEnvironment = field("environment");
        const rawEvents = data.getAll("allowed_events").filter((e): e is string => typeof e === "string");
        const patterns = field("allowed_ref_patterns")
            .split(/[\n,]/)
            .map((p) => p.trim())
            .filter(Boolean);

        const values = {
            provider,
            repository: rawRepository,
            workflow_path: rawWorkflowPath,
            environment: rawEnvironment,
            allowed_events: rawEvents,
            patterns: patterns.join("\n"),
        };
        const invalid = (error: string) => fail(400, { action: "add_publisher", error, values });

        let providers: ServerOidcProvider[];
        try {
            providers = await getCachedOidcProviders(client);
        } catch {
            return invalid("Couldn't load the list of providers, please try again later");
        }

        const forge = isForge(provider) ? providers.find((p) => p.id === provider) : undefined;
        if (!forge) {
            return invalid("Choose a provider");
        }

        const parsed = parseForgeUrl(rawRepository);
        if (parsed && parsed.provider !== forge.id) {
            const urlForge = providers.find((p) => p.id === parsed.provider)?.name ?? parsed.provider;
            return invalid(`That's a ${urlForge} repository, but ${forge.name} is selected`);
        }
        const repository = parsed?.repo ?? rawRepository.replace(/\.git$|\/+$/g, "");
        if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
            return invalid("Repository must be in the form owner/repo");
        }

        const workflowDir = `${forge.workflow_dir}/workflows/`;
        const workflow_path = rawWorkflowPath.startsWith(workflowDir)
            ? rawWorkflowPath.slice(workflowDir.length)
            : rawWorkflowPath;
        if (!/^[^/]+\.ya?ml$/.test(workflow_path)) {
            return invalid(`Workflow must be a .yml or .yaml file in ${workflowDir}`);
        }

        const allowed_events = rawEvents.filter((e) => forge.events.includes(e));
        if (allowed_events.length === 0) {
            return invalid("Select at least one trigger");
        }

        const environment = forge.supports_environments ? rawEnvironment || undefined : undefined;

        try {
            const created = await client.createTrustedPublisher(params.id, {
                provider: forge.id,
                repository,
                workflow_path,
                environment,
                allowed_events,
                allowed_ref_patterns: patterns.length ? patterns : undefined,
            });
            return { action: "add_publisher", success: true, created };
        } catch (e) {
            if (e instanceof IndexError) return fail(400, { action: "add_publisher", error: e.message, values });
            throw e;
        }
    },
    delete_publisher: async ({ cookies, request, params, fetch }) => {
        const client = await tryCreateAuthenticatedClient(cookies, fetch);
        if (client.lastAuthStatus() === SetTokensResult.UNSET) {
            return fail(401, { action: "delete_publisher", error: "You need to be authenticated" });
        }

        const data = await request.formData();
        const publisher_id = toIntSafe(data.get("publisher_id") as string | null);
    
        if (!publisher_id) return fail(400, { action: "delete_publisher", error: "Publisher ID is required" })

        try {
            await client.deleteTrustedPublisher(params.id, publisher_id);
            return { action: "delete_publisher", success: true };
        } catch (e) {
            if (e instanceof IndexError) return fail(400, { action: "delete_publisher", error: e.message });
            throw e;
        }
    },
};

export const load: PageServerLoad = async ({ fetch, url, params, cookies, parent }) => {
    const version_params: GetModVersionsParams = {
        page: toIntSafe(url.searchParams.get("page")),
        per_page: toIntSafe(url.searchParams.get("per_page")) ?? 20,
        status: (url.searchParams.get("status") as ModStatus) ?? "accepted",
    };

    const id = params.id;
    const version_string = url.searchParams.get("version") ?? "latest";

    const client = await tryCreateAuthenticatedClient(cookies, fetch);

    let mod: ServerMod | undefined = undefined;
    try {
        mod = await client.getMod(id);
        mod.developers = mod.developers.sort((a, b) => {
            if (a.is_owner) {
                return -1;
            } else if (b.is_owner) {
                return 1;
            }

            return a.id - b.id;
        });
    } catch (e) {
        return error(404, "Mod not found.");
    }

    let deprecation: ServerModDeprecation[] | undefined = undefined;
    try {
        deprecation = await client.getModDeprecation(id);
    } catch (e) {
        // probably don't make the whole thing fail if it's only about an error getting deprecations
    }

    let version = undefined;
    try {
        version = await client.getModVersion(id, version_string);
    } catch (e) {
        // fallback happens a little later
    }

    if (!version && version_string == "latest" && mod.versions.length) {
        // version info is probably just stuck in pending
        // this doesn't run all the time, as it may produce undesirable results
        try {
            version = await client.getModVersion(id, mod.versions[0].version);
        } catch (e) {
            // this really shouldn't fail, but whatever!
        }
    }

    if (!version) {
        return error(404, "Version not found.");
    }

    // override pending-only mods to be pending by default to show at least a version
    const mod_pending = mod.versions.length == 1 && version.status != "accepted";
    if (mod_pending && !url.searchParams.has("status")) {
        version_params.status = "pending";
    }

    const comment_page = toIntSafe(url.searchParams.get("comment_page")) ?? 1;
    const comment_per_page = 10;

    const thread = await client.getModVersionThread(id, version.version);
    let comments: Paginated<ServerModVersionThreadComment> | null = null;
    if (thread) {
        comments = await client.getModVersionThreadComments(id, version.version, comment_page, comment_per_page);
    }

    let versions: Paginated<ServerModVersion> = { count: 0, data: [] };
    try {
        versions = await client.getModVersions(id, version_params);
    } catch (e) {}

    let tags: ServerTag[] = [];
    try {
        tags = await getCachedTags(client);
    } catch (e) {}

    const { loggedInUser } = await parent();
    let publishers: ServerTrustedPublisher[] | null = null;
    let oidcProviders: ServerOidcProvider[] = [];
    if (loggedInUser && mod.developers.some((d) => d.id === loggedInUser.id)) {
        try {
            publishers = await client.getTrustedPublishers(id);
        } catch {}

        try {
            oidcProviders = await getCachedOidcProviders(client);
        } catch {}
    }

    return {
        mod,
        deprecation,
        version,
        versions,
        tags,
        version_params,
        thread,
        comments,
        comment_page,
        comment_per_page,
        publishers,
        oidcProviders,
    };
};
