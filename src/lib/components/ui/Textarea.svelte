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
        padding: 0.5rem;
        overflow: auto;
        field-sizing: content;
        color: inherit;
        background-color: transparent;
        border: 2px solid var(--background-800);
        border-radius: var(--radius-small);
        outline: 0;
    }
</style>
