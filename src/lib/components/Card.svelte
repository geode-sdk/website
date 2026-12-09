<script lang="ts">
    import type { Snippet } from "svelte";
    import Icon from "./Icon.svelte";

    interface Props {
        children?: Snippet;
        semitransparent?: boolean;
        /** any CSS length, e.g. "var(--gap-large)"; defaults to the .box padding */
        padding?: string;
        /** add fancy cube jumping over spikes */
        cubeJump?: boolean;
    }

    const { children, semitransparent = false, padding, cubeJump = false }: Props = $props();
</script>

<div
    class="box"
    data-semitransparent={semitransparent || undefined}
    data-cube-jump={cubeJump || undefined}
    style:--box-padding={padding}>
    {#if cubeJump}
        <div class="cubejump" aria-hidden="true">
            <span class="cube"><Icon icon="gd" --icon-size="2rem" /></span>
            <svg class="spikes" viewBox="0 0 72 24">
                <polygon points="0,24 12,0 24,24" />
                <polygon points="24,24 36,0 48,24" />
                <polygon points="48,24 60,0 72,24" />
            </svg>
        </div>
    {/if}
    {@render children?.()}
</div>

<style>
    .box {
        --_background: var(--background-950);

        background-color: var(--card-background, var(--_background));
        border-radius: var(--radius-normal);
        box-shadow: var(--shadow-normal);
        transition: background-color var(--transition-duration) var(--transition-easing);
    }

    .box[data-semitransparent] {
        --_background: color-mix(in oklab, var(--background-950) 70%, transparent);
        backdrop-filter: blur(8px);
    }

    .box[data-cube-jump] {
        position: relative;
    }

    .cubejump {
        position: absolute;
        inset-block-end: 100%;
        inset-inline-end: var(--radius-normal);
        inline-size: 4.5rem;
        block-size: 4.5rem;
        pointer-events: none;
    }

    .spikes {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        inline-size: 4.5rem;
        block-size: 1.5rem;
        fill: var(--card-background, var(--_background));
    }

    .cube {
        position: absolute;
        inset-block-end: 1.75rem;
        inset-inline-end: -0.75rem;
        color: var(--accent-300);
        rotate: -20deg;
    }
</style>
