export const FORGE_KINDS = ["github", "codeberg"] as const;
export type ForgeKind = (typeof FORGE_KINDS)[number];

export interface ServerTrustedPublisher {
    id: number;
    mod_id: string;
    repository_id: number;
    repository_owner_id: number;
    repository_name: string;
    workflow_path: string;
    provider: ForgeKind;
    environment: string | null;
    allowed_events: string[];
    allowed_ref_patterns: string[] | null;
    created_by: number;
    created_by_display_name: string;
    created_at: string;
    last_used_at: string | null;
}

export interface CreateTrustedPublisherBody {
    repository: string;
    workflow_path: string;
    provider: ForgeKind;
    environment?: string;
    allowed_events: string[];
    allowed_ref_patterns?: string[];
}

export interface ServerModVersionProvenance {
    repository: string;
    workflow_path: string;
    provider: ForgeKind;
    git_ref: string;
    commit_sha: string;
    run_id: string;
}

export interface ServerOidcProvider {
    id: ForgeKind;
    name: string;
    workflow_dir: string;
    events: string[];
    supports_environments: boolean;
}
