<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "./Icon.svelte";

    interface Props {
        /** plain text summary; use the `summary` snippet for anything richer */
        title?: string;
        summary?: Snippet;
        open?: boolean;
        /** rollovers sharing a name open one at a time */
        name?: string;
        children?: Snippet;
    }

    let { title, summary, open = $bindable(true), name, children }: Props = $props();
</script>

<details class="rollover | box" bind:open {name}>
    <summary class="cluster box">
        <span class="chevron"><Icon icon="down" /></span>
        {#if summary}
            {@render summary()}
        {:else}
            {title}
        {/if}
    </summary>
    <div class="content | stack box">{@render children?.()}</div>
</details>

<style>
    .rollover {
        --box-padding: var(--gap-small);

        border-radius: var(--radius-normal);
        transition: background-color var(--transition-duration) var(--transition-easing);

        &[open] {
            background-color: color-mix(in srgb, var(--background-300) 10%, transparent);
        }
    }

    summary {
        --box-padding: var(--gap-small);
        --cluster-align: start;

        font-size: var(--rollover-font-size, 0.9em);
        color: var(--text-50);
        list-style: none;
        cursor: pointer;
        user-select: none;
        transition: color var(--transition-duration) var(--transition-easing);

        &::-webkit-details-marker {
            display: none;
        }

        &:hover {
            color: var(--secondary-50);
            text-decoration: underline;
        }

        [open] > & {
            color: var(--secondary-300);
            border-block-end: 1px solid color-mix(in srgb, var(--secondary-300) 25%, transparent);
        }
    }

    /* one line tall, so the chevron centres on the first line of a multi-line summary */
    .chevron {
        display: inline-flex;
        align-items: center;
        block-size: 1lh;
        transition: rotate var(--transition-duration) var(--transition-easing);

        [open] > summary > & {
            rotate: -180deg;
        }
    }

    .content {
        --stack-gap: var(--gap-tiny);
        --box-padding: var(--gap-small);
    }
</style>
