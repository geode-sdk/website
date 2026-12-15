<script lang="ts">
    import { yaml } from "svelte-highlight/languages";
    import CodeExample from "#lib/components/CodeExample.svelte";
    import type { ForgeKind } from "#lib/api/models/trusted-publisher.ts";
    import { forgeActionsName, forgeRepoUrl } from "#lib/forge.ts";

    interface Props {
        modId: string;
        provider?: ForgeKind;
        workflowFile?: string;
        environment?: string | null;
        open?: boolean;
    }

    let { modId, provider = "github", workflowFile = "publish.yml", environment = null, open = false }: Props = $props();

    const API = "https://api.geode-sdk.org";

    const WORKFLOW_DIRS: Record<ForgeKind, string> = {
        github: ".github",
        codeberg: ".forgejo",
    };

    const JOB_SETUP: Record<ForgeKind, string> = {
        github: `runs-on: ubuntu-latest
            permissions:
              id-token: write`,
        codeberg: `runs-on: codeberg-tiny
            enable-openid-connect: true`,
    };

    const fileName = $derived(workflowFile.replace(/^\.[^/]+\/workflows\//, ""));
    const releaseUrl = $derived(
        `${forgeRepoUrl(provider, "\${{ github.repository }}")}/releases/download/\${{ github.ref_name }}/${modId}.geode`,
    );

    const code = $derived(`
        # ${WORKFLOW_DIRS[provider]}/workflows/${fileName}
        name: Publish to Geode Index
        on:
          release:
            types: [published]
        jobs:
          publish:
            ${JOB_SETUP[provider]}${environment ? `\n            environment: ${environment}` : ""}
            steps:
              - name: Get Geode publishing token
                id: auth
                run: |
                  OIDC=$(curl -sf -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \\
                    "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=${API}" | jq -r .value)
                  TOKEN=$(curl -sf -X POST ${API}/v1/oidc/exchange \\
                    -H "Content-Type: application/json" \\
                    -d "{\\"token\\":\\"$OIDC\\",\\"mod_id\\":\\"${modId}\\"}" | jq -r .payload)
                  echo "::add-mask::$TOKEN"
                  echo "token=$TOKEN" >> "$GITHUB_OUTPUT"
              - name: Submit version
                run: |
                  curl -sf -X POST ${API}/v1/mods/${modId}/versions \\
                    -H "Authorization: Bearer \${{ steps.auth.outputs.token }}" \\
                    -H "Content-Type: application/json" \\
                    -d "{\\"download_link\\":\\"${releaseUrl}\\"}"
    `);
</script>

<details {open}>
    <summary>Example {forgeActionsName(provider)} workflow</summary>
    <CodeExample {code} language={yaml} />
</details>
