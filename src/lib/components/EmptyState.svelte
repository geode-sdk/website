<script lang="ts">
    import type { Snippet } from "svelte";
    import type { KnownIcon } from "#lib";
    import Icon from "./Icon.svelte";

    interface Props {
        icon?: KnownIcon;
        title: string;
        /** what will show up here, or how to get started */
        hint?: string;
        /** a button or link to get started */
        action?: Snippet;
    }

    const { icon, title, hint, action }: Props = $props();
</script>

<div class="empty-state | stack box">
    {#if icon}
        <span class="empty-icon" aria-hidden="true"><Icon {icon} /></span>
    {/if}
    <p class="empty-title">{title}</p>
    {#if hint}
        <p class="hint">{hint}</p>
    {/if}
    {@render action?.()}
</div>

<style>
    .empty-state {
        --stack-align: center;
        --box-padding: var(--gap-large) var(--gap-normal);

        text-align: center;
    }

    .empty-icon {
        --icon-size: 3rem;

        color: var(--background-600);
    }

    .empty-title {
        font-family: var(--font-heading);
        font-size: var(--font-size-large);
        font-weight: 600;
        color: var(--text-50);
    }
</style>
