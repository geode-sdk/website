export const PUBLISHER_EVENTS = ["push", "release", "workflow_dispatch", "schedule", "repository_dispatch"] as const;
export type PublisherEvent = (typeof PUBLISHER_EVENTS)[number];

export interface ServerTrustedPublisher {
    id: number;
    mod_id: string;
    repository_id: number;
    repository_owner_id: number;
    repository_name: string;
    workflow_path: string;
    environment: string | null;
    allowed_events: PublisherEvent[];
    allowed_ref_patterns: string[] | null;
    created_by: number;
    created_by_display_name: string;
    created_at: string;
    last_used_at: string | null;
}

export interface CreateTrustedPublisherBody {
    repository: string;
    workflow_path: string;
    environment?: string;
    allowed_events: PublisherEvent[];
    allowed_ref_patterns?: string[];
}

export interface ServerModVersionProvenance {
    repository: string;
    workflow_path: string;
    git_ref: string;
    commit_sha: string;
    run_id: string;
}
