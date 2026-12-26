<script lang="ts">
    import type { HTMLInputAttributes } from "svelte/elements";

    type Props = {
        value?: string;
    } & HTMLInputAttributes;

    const { value = "", ...restProps }: Props = $props();
</script>

<input type="text" {value} {...restProps} />

<style>
    input {
        display: block;
        width: 100%;
        padding: 0.75rem 0.875rem;
        font: inherit;
        color: var(--text-50);
        background-color: var(--background-900);
        border: 1px solid var(--background-700);
        border-radius: var(--radius-normal);
        transition: border-color var(--transition-duration) var(--transition-easing);
    }

    input::placeholder {
        color: var(--background-400);
    }

    input:hover {
        border-color: var(--background-600);
    }

    /* the border steps aside so the ring isn't drawn twice */
    input:focus-visible {
        outline: 2px solid var(--accent-300);
        outline-offset: 1px;
        border-color: transparent;
    }
</style>
