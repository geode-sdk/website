<script lang="ts">
    import { yaml } from "svelte-highlight/languages";
    import CodeExample from "#lib/components/CodeExample.svelte";

    interface Props {
        modId: string;
        workflowFile?: string;
        environment?: string | null;
        open?: boolean;
    };

    let { modId, workflowFile = "publish.yml", environment = null, open = false }: Props = $props();

    const API = "https://api.geode-sdk.org";
    const code = $derived(`
        # .github/workflows/${workflowFile.replace(/^\.github\/workflows\//, "")}
        name: Publish to Geode Index
        on:
          release:
            types: [published]
        jobs:
          publish:
            runs-on: ubuntu-latest${environment ? `\n            environment: ${environment}` : ""}
            permissions:
              id-token: write
            steps:
              - name: Get Geode publishing token
                id: auth
                run: |
                  OIDC=$(curl -sf -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \\
                    "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=${API}" | jq -r .value)
                  TOKEN=$(curl -sf -X POST ${API}/v1/login/github/oidc \\
                    -H "Content-Type: application/json" \\
                    -d "{\\"token\\":\\"$OIDC\\",\\"mod_id\\":\\"${modId}\\"}" | jq -r .payload)
                  echo "::add-mask::$TOKEN"
                  echo "token=$TOKEN" >> "$GITHUB_OUTPUT"
              - name: Submit version
                run: |
                  curl -sf -X POST ${API}/v1/mods/${modId}/versions \\
                    -H "Authorization: Bearer \${{ steps.auth.outputs.token }}" \\
                    -H "Content-Type: application/json" \\
                    -d "{\\"download_link\\":\\"https://github.com/\${{ github.repository }}/releases/download/\${{ github.ref_name }}/${modId}.geode\\"}"
    `);
</script>

<details {open}>
    <summary>Example GitHub Actions workflow</summary>
    <CodeExample {code} language={yaml} />
</details>