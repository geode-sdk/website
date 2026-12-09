export interface ServerDeveloper {
    id: number;
    username: string;
    display_name: string;
    verified: boolean;
    admin: boolean;
    github_id: number | null;
}

export interface ServerDeveloperProfile {
    id: number;
    username: string;
    display_name: string;
    verified: boolean;
    admin: boolean;
    github_id: number | null;
    has_accepted_mod: boolean;
    email: string | null;
    totp_enabled: boolean;
    /** unused recovery codes, null when TOTP is not enabled */
    recovery_codes_remaining: number | null;
}

export interface ServerTag {
    id: number;
    name: string;
    display_name: string;
    is_readonly: boolean;
}
