<script lang="ts">
    import { enhance } from "$app/forms";
    import type { ServerTrustedPublisher } from "#lib/api/models/trusted-publisher.ts";
    import type { ServerModDeveloper } from "#lib/api/models/mod-developer.ts";
    import { serverTimestampToAgoString, serverTimestampToDateString } from "#lib";
    import { forgeIcon, forgeRepoUrl } from "#lib/forge.ts";
    import Icon from "#lib/components/Icon.svelte";
    import Label from "#lib/components/Label.svelte";
    import Link from "#lib/components/Link.svelte";
    import Button from "#lib/components/Button.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";

    interface Props {
        publisher: ServerTrustedPublisher;
        developers: ServerModDeveloper[]
        canManage: boolean;
    }

    let { publisher, developers, canManage }: Props = $props();
    
    const creator = $derived(developers.find((d) => d.id === publisher.created_by));
    const repoUrl = $derived(forgeRepoUrl(publisher.provider, publisher.repository_name));
</script>

<article class="publisher | stack">
    <header class="cluster">
        <span class="with-icon">
            <Icon icon={forgeIcon(publisher.provider)} />
            <Link href={repoUrl} newTab={true}>{publisher.repository_name}</Link>
        </span>
        <code>{publisher.workflow_path}</code>
        {#if publisher.environment}
            <Label design="accent-alt">env: {publisher.environment}</Label>
        {/if}
    </header>

    <div class="cluster">
        {#each publisher.allowed_events as event}
            <Label design="secondary">{event}</Label>
        {/each}
        {#each publisher.allowed_ref_patterns ?? [] as pattern}
            <Label design="gray" icon="version">{pattern}</Label>
        {/each}
    </div>

    <p class="meta">
        Added by {publisher.created_by_display_name}
        <span title={serverTimestampToDateString(publisher.created_at)}>
            {serverTimestampToAgoString(publisher.created_at)}
        </span>
        •
        {#if publisher.last_used_at}
            last used <span title={serverTimestampToDateString(publisher.last_used_at)}>
                {serverTimestampToAgoString(publisher.last_used_at)}
            </span>
        {:else}
            never used
        {/if}
    </p>

    {#if !creator}
        <InfoBox type="warning">
            The developer who added this publisher no longer has access to this mod, so it will not work.
            Remove it and add it again.
        </InfoBox>
    {/if}

    {#if canManage}
        <form
            method="POST"
            action="?/delete_publisher"
            use:enhance={({ cancel }) => {
                if (!confirm(`Remove trusted publisher ${publisher.repository_name}?`)) cancel();
            }}
        >
            <input type="hidden" name="publisher_id" value={publisher.id} />
            <Button type="submit" design="danger" size="small" icon="delete">Remove</Button>
        </form>
    {/if}
</article>

<style>
.publisher {
    --stack-gap: var(--gap-small);
    padding: 0.75rem 1rem;
    border-radius: var(--radius-normal);
    background-color: color-mix(in srgb, var(--background-500) 25%, transparent);

    & header {
        --cluster-justify: space-between;
    }
}

.meta {
    font-size: var(--font-size-small);
    color: var(--text-400);
}
</style>
