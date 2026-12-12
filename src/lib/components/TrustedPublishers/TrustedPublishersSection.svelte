<script lang="ts">
    import type { ServerMod } from "#lib/api/models/mod.ts";
    import type { ServerTrustedPublisher } from "#lib/api/models/trusted-publisher.ts";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import PublishWorkflowSnippet from './PublishWorkflowSnippet.svelte';
    import TrustedPublisherCard from "./TrustedPublisherCard.svelte";
    import TrustedPublisherForm from "./TrustedPublisherForm.svelte";

    interface Props {
        mod: ServerMod;
        publishers: ServerTrustedPublisher[];
        ownsMod: boolean;
        form: {
            action?: string;
            error?: string;
            success?: boolean;
            created?: ServerTrustedPublisher;
            values?: Record<string, unknown>;
        } | null;
    }

    let { mod, publishers, ownsMod, form }: Props = $props();

    const created = $derived(
        form?.action === "add_publisher" && form.success ? form.created : undefined,
    );
</script>

<section class="publishing | stack">
    <InfoBox type="info">
        Let a GitHub Actions workflow submit new versions without a personal access token.
        Versions published this way are still reviewed like manual submissions.
    </InfoBox>

    <div class="list | stack">
        <h2>Trusted publishers</h2>
        {#each publishers as publisher (publisher.id)}
            <TrustedPublisherCard {publisher} developers={mod.developers} canManage={ownsMod} />
        {:else}
            <p class="empty">No trusted publishers configured yet.</p>
        {/each}
    </div>
    
    <hr>

    {#if ownsMod}
        <TrustedPublisherForm sourceUrl={mod.repository ?? mod.links?.source} {form} />
        <hr>
    {:else}
        <InfoBox type="info">Only the mod owner can add or remove trusted publishers.</InfoBox>
    {/if}

    <PublishWorkflowSnippet modId={mod.id}
        workflowFile={created?.workflow_path} environment={created?.environment}
        open={!!created} />
</section>

<style>
    .publishing {
        --stack-gap: var(--gap-normal);
    }

    .list {
        --stack-gap: var(--gap-small);
    }

    .empty {
        padding: 1rem;
        text-align: center;
        color: var(--text-400);
        border: 2px dashed var(--background-800);
        border-radius: var(--radius-normal);
    }

    hr {
        width: 100%;
        margin-inline: 0;
        border: 0;
        border-top: 2px solid var(--background-800);
    }
</style>