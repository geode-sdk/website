import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
    PUBLIC_GTAG_ID: { public: true, schema: (input) => input },
    PRIVATE_REDIS_URL: { schema: (input) => input },
    PUBLIC_API_ENDPOINT: { public: true, schema: (input) => input },
    PRIVATE_ENDPOINT_ENABLED: { schema: (input) => input },
    PRIVATE_API_ENDPOINT: { schema: (input) => input },
    TRUSTED_PROXIES: {
        description:
            "Comma-separated IPs or CIDRs of proxies allowed to set X-Forwarded-For. Loopback is always trusted.",
        schema: (input) =>
            (input ?? "")
                .split(",")
                .map((entry) => entry.trim())
                .filter((entry) => entry !== ""),
    },
});
