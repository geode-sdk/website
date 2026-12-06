<script lang="ts">
    import type { KnownIcon } from "#lib";
    import Icon from "./Icon.svelte";

    import { Tween } from "svelte/motion";
    import { quintOut } from "svelte/easing";

    interface Props {
        icon: KnownIcon;
        text: string;
        num: number;
    }

    let { icon, text, num }: Props = $props();

    const tween = new Tween(0, { duration: 1500, easing: quintOut });

    const beginCount = (node: HTMLElement) => {
        $effect(() => {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.reverse().forEach((entry) => {
                        if (entry.isIntersecting) {
                            tween.target = num;
                        }
                    });
                },
                {
                    threshold: 0.65,
                },
            );
            observer.observe(node);
            return () => observer.unobserve(node);
        });
    };
</script>

<div class="with-icon">
    <Icon {icon} />
    <span class="countup" use:beginCount>{tween.current.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
    {text}
</div>

<style>
    div {
        border: 0.15rem color-mix(in srgb, var(--background-300) 50%, transparent) solid;
        border-radius: var(--radius-normal);

        background-color: color-mix(in srgb, var(--background-500) 20%, transparent);
        color: var(--text-100);
        font-size: var(--font-size-large);

        padding: var(--gap-small);
        font-family: var(--font-monospace);

        --with-icon-gap: var(--gap-tiny);

        & :global(svg) {
            opacity: 50%;
            color: var(--secondary-300);
        }
        & :global(span) {
            color: var(--primary-300);
            font-weight: 500;
            font-style: normal;
            width: var(--num-width);
            text-align: center;
        }
    }
</style>
