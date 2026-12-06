<script lang="ts">
    import type { ServerSimpleMod } from "#lib/api/models/mod.ts";

    interface Props {
        mod: ServerSimpleMod;
    }

    let { mod }: Props = $props();
</script>

<div class="card">
    <div>
        <p class="bigger">
            {mod.versions[0].name} v{mod.versions[0].version}
        </p>
        <p class="smaller">{mod.id}</p>
    </div>

    {#if mod.versions[0].status !== "pending"}
        <p class="info">{mod.versions[0].info ?? "No info provided"}</p>
    {/if}
</div>

<style lang="css">
    .bigger {
        font-size: 1.1rem;
        color: var(--text-50);
    }

    .smaller {
        font-size: 0.8rem;
        color: var(--text-300);
    }

    .card {
        --card-base-color: var(--background-500);

        background-color: color-mix(in srgb, var(--card-base-color) 15%, transparent);
        padding: 0.5rem;
        border-radius: 0.5rem;
    }

    .info {
        border-top: 1px solid var(--background-300);
        padding-top: 0.5rem;
        margin-top: 0.5rem;
        white-space-collapse: preserve-breaks;
    }
</style>
