<script lang="ts">
    import type { ServerModVersionProvenance } from "#lib/api/models/trusted-publisher.ts";
    import Icon from "#lib/components/Icon.svelte";
    import Link from "#lib/components/Link.svelte";

    interface Props {
        provenance: ServerModVersionProvenance;
        detailed?: boolean;
    }

    let { provenance, detailed = false }: Props = $props();

    const repo = $derived(`https://github.com/${provenance.repository}`);
    const shortRef = $derived(provenance.git_ref.replace(/^refs\/(heads|tags)\//, ""));
</script>

<span class="card-info | with-icon" title="Published by GitHub Actions">
    <Icon icon="github" />
    <Link href={`${repo}/actions/runs/${provenance.run_id}`} newTab={true}>Published via GitHub Actions</Link>
</span>

{#if detailed}
    <ul role="list" class="provenance-details">
        <li>Repository: <Link href={repo} newTab={true}>{provenance.repository}</Link></li>
        <li>Workflow: <Link href={`${repo}/blob/${provenance.commit_sha}/${provenance.workflow_path}`} newTab={true}>
            <code>{provenance.workflow_path}</code>
        </Link></li>
        <li>Ref: <code>{shortRef}</code></li>
        <li>Commit: <Link href={`${repo}/commit/${provenance.commit_sha}`} newTab={true}>
            <code>{provenance.commit_sha.slice(0, 7)}</code>
        </Link></li>
    </ul>
{/if}