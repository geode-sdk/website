<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        label: string;
        hint?: string;
        input: Snippet<[string, string | undefined]>;
    }

    const id = $props.id();
    let { label, hint, input }: Props = $props();

    const hintId = $derived(() => (hint ? `${id}-hint` : undefined));
</script>

<div class="flow | field-container">
    <label for={id}>{label}</label>
    {@render input(id, hintId())}
    {#if hint}
        <p id={hintId()} class="field-hint">{hint}</p>
    {/if}
</div>

<style>
    .field-container {
        --flow-size: 0.3em;
    }

    .field-hint {
        font-size: var(--font-size-small);
        color: var(--text-300);
    }
</style>
