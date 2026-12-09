<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        /** text shown in the middle of the line */
        children?: Snippet;
    }

    const { children }: Props = $props();
</script>

{#if children}
    <p>{@render children()}</p>
{:else}
    <hr />
{/if}

<style>
    p {
        display: flex;
        align-items: center;
        gap: var(--gap-normal);
        font-size: var(--font-size-small);
        color: var(--text-400);
    }

    p::before,
    p::after {
        content: "";
        flex: 1;
        border-block-start: 1px solid var(--background-800);
    }

    hr {
        margin-inline: 0;
        border: 0;
        border-block-start: 1px solid var(--background-800);
    }
</style>
