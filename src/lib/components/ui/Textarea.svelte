<script lang="ts">
    import type { HTMLTextareaAttributes } from "svelte/elements";

    type Props = {
        value?: string;
    } & HTMLTextareaAttributes;

    const { value = "", ...restProps }: Props = $props();
</script>

<textarea {value} {...restProps}></textarea>

<style>
    textarea {
        display: block;
        width: 100%;
        padding: 0.75rem 0.875rem;
        overflow: auto;
        field-sizing: content;
        font: inherit;
        color: var(--text-50);
        background-color: var(--background-900);
        border: 1px solid var(--background-700);
        border-radius: var(--radius-normal);
        transition: border-color var(--transition-duration) var(--transition-easing);
    }

    textarea::placeholder {
        color: var(--background-400);
    }

    textarea:hover {
        border-color: var(--background-600);
    }

    /* the border steps aside so the ring isn't drawn twice */
    textarea:focus-visible {
        outline: 2px solid var(--accent-300);
        outline-offset: 1px;
        border-color: transparent;
    }
</style>
