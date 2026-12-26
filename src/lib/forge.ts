import type { KnownIcon } from "#lib";
import { FORGE_KINDS, type ForgeKind } from "./api/models/trusted-publisher";

const FORGE_HOSTS: Record<ForgeKind, string> = {
    github: "https://github.com",
    codeberg: "https://codeberg.org",
};

const FORGE_ACTIONS_NAMES: Record<ForgeKind, string> = {
    github: "GitHub Actions",
    codeberg: "Forgejo Actions",
};

const EVENT_ICONS: Record<string, KnownIcon> = {
    push: "event-push",
    release: "event-release",
    workflow_dispatch: "event-workflow_dispatch",
    schedule: "event-schedule",
    repository_dispatch: "event-repository_dispatch",
};

export const isForge = (p: string): p is ForgeKind => FORGE_KINDS.includes(p as ForgeKind);

export const forgeIcon = (p: ForgeKind): KnownIcon => p;
export const forgeActionsName = (p: ForgeKind) => FORGE_ACTIONS_NAMES[p];
export const eventIcon = (event: string): KnownIcon => EVENT_ICONS[event] ?? "status";

export const forgeRepoUrl = (p: ForgeKind, repo: string) => `${FORGE_HOSTS[p]}/${repo}`;
export const forgeCommitUrl = (p: ForgeKind, repo: string, sha: string) => `${forgeRepoUrl(p, repo)}/commit/${sha}`;
export const forgeRunUrl = (p: ForgeKind, repo: string, runId: string) =>
    `${forgeRepoUrl(p, repo)}/actions/runs/${runId}`;
export const forgeFileUrl = (p: ForgeKind, repo: string, sha: string, path: string) =>
    p === "github"
        ? `${forgeRepoUrl(p, repo)}/blob/${sha}/${path}`
        : `${forgeRepoUrl(p, repo)}/src/commit/${sha}/${path}`;

export function parseForgeUrl(url: string): { provider: ForgeKind; repo: string } | null {
    const trimmed = url.trim();

    for (const provider of FORGE_KINDS) {
        const host = new URL(FORGE_HOSTS[provider]).host.replace(/\./g, "\\.");
        const match = new RegExp(
            `^(?:https?://)?(?:www\\.)?${host}/([\\w.-]+)/([\\w.-]+?)(?:\\.git)?(?:[/?#].*)?$`,
            "i",
        ).exec(trimmed);

        if (match) {
            return { provider, repo: `${match[1]}/${match[2]}` };
        }
    }

    return null;
}
