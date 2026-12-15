<script lang="ts">
    import type { ServerMod } from "#lib/api/models/mod.ts";
    import type { ServerOidcProvider, ServerTrustedPublisher } from "#lib/api/models/trusted-publisher.ts";
    import { parseForgeUrl } from "#lib/forge.ts";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import PublishWorkflowSnippet from './PublishWorkflowSnippet.svelte';
    import TrustedPublisherCard from "./TrustedPublisherCard.svelte";
    import TrustedPublisherForm from "./TrustedPublisherForm.svelte";

    interface Props {
        mod: ServerMod;
        publishers: ServerTrustedPublisher[];
        providers: ServerOidcProvider[];
        ownsMod: boolean;
        form: {
            action?: string;
            error?: string;
            success?: boolean;
            created?: ServerTrustedPublisher;
            values?: Record<string, unknown>;
        } | null;
    }

    let { mod, publishers, providers, ownsMod, form }: Props = $props();

    const sourceUrl = $derived(mod.repository ?? mod.links?.source);

    const created = $derived(
        form?.action === "add_publisher" && form.success ? form.created : undefined,
    );

    const snippetProvider = $derived(
        created?.provider ??
            publishers[0]?.provider ??
            (sourceUrl ? parseForgeUrl(sourceUrl)?.provider : undefined) ??
            "github",
    );
</script>

<section class="publishing | stack">
    <InfoBox type="info">
        Let CI workflows submit new versions without a personal access token.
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
        <TrustedPublisherForm {providers} {sourceUrl} {form} />
        <hr>
    {:else}
        <InfoBox type="info">Only the mod owner can add or remove trusted publishers.</InfoBox>
    {/if}

    <PublishWorkflowSnippet modId={mod.id} provider={snippetProvider}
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