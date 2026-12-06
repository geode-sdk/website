<script lang="ts">
    import type { Snippet } from "svelte";

    interface Props {
        children?: Snippet;
        semitransparent?: boolean;
    }

    const { children, semitransparent = false }: Props = $props();
</script>

<!-- set --card-background on an ancestor to recolour the card -->
<div class="box" data-semitransparent={semitransparent || undefined}>
    {@render children?.()}
</div>

<style>
    div {
        --_background: var(--background-950);

        background-color: var(--card-background, var(--_background));
        border-radius: var(--radius-normal);
        box-shadow: var(--shadow-normal);
        transition: background-color var(--transition-duration) var(--transition-easing);
    }

    div[data-semitransparent] {
        --_background: color-mix(in oklab, var(--background-950) 70%, transparent);
        backdrop-filter: blur(8px);
    }
</style>
