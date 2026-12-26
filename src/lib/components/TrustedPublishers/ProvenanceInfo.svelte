<script lang="ts">
    import type { ServerModVersionProvenance } from "#lib/api/models/trusted-publisher.ts";
    import { forgeActionsName, forgeCommitUrl, forgeFileUrl, forgeIcon, forgeRepoUrl, forgeRunUrl } from "#lib/forge.ts";
    import Icon from "#lib/components/Icon.svelte";
    import Link from "#lib/components/Link.svelte";

    interface Props {
        provenance: ServerModVersionProvenance;
        detailed?: boolean;
    }

    let { provenance, detailed = false }: Props = $props();

    const actionsName = $derived(forgeActionsName(provenance.provider));
    const shortRef = $derived(provenance.git_ref.replace(/^refs\/(heads|tags)\//, ""));
</script>

<span class="card-info | with-icon" title="Published by {actionsName}">
    <Icon icon={forgeIcon(provenance.provider)} />
    <Link href={forgeRunUrl(provenance.provider, provenance.repository, provenance.run_id)} newTab={true}>
        Published via {actionsName}
    </Link>
</span>

{#if detailed}
    <ul role="list" class="provenance-details">
        <li>
            Repository: <Link href={forgeRepoUrl(provenance.provider, provenance.repository)} newTab={true}>
                {provenance.repository}
            </Link>
        </li>
        <li>
            Workflow: <Link
                href={forgeFileUrl(provenance.provider, provenance.repository, provenance.commit_sha, provenance.workflow_path)}
                newTab={true}>
                <code>{provenance.workflow_path}</code>
            </Link>
        </li>
        <li>Ref: <code>{shortRef}</code></li>
        <li>
            Commit: <Link
                href={forgeCommitUrl(provenance.provider, provenance.repository, provenance.commit_sha)}
                newTab={true}>
                <code>{provenance.commit_sha.slice(0, 7)}</code>
            </Link>
        </li>
    </ul>
{/if}
