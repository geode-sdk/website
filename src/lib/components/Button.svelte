<script lang="ts">
    import type { KnownIcon } from "#lib";
    import type { Snippet } from "svelte";
    import Icon from "./Icon.svelte";
    import type { ClassValue, HTMLButtonAttributes, HTMLAnchorAttributes } from "svelte/elements";

    type Style = "primary-filled-dark" | "primary-filled" | "secondary-filled" | "hollow" | "dark-small" | "danger";
    type Size = "large" | "normal" | "small";
    type Props = {
        design?: Style;
        href?: string | undefined;
        icon?: KnownIcon | undefined;
        iconOnRight?: boolean;
        disabled?: boolean;
        class?: ClassValue;
        size?: Size;
        bold?: boolean;
        type?: "button" | "submit" | "reset";
        onclick?: () => void;
        children?: Snippet;
    } & (HTMLButtonAttributes | HTMLAnchorAttributes);

    let {
        design = "hollow",
        href = undefined,
        icon = undefined,
        iconOnRight = false,
        disabled = false,
        type = "button",
        class: className = undefined,
        size = "normal",
        bold = false,
        onclick,
        children,
        ...restProps
    }: Props = $props();

    const isLink = $derived(href !== undefined);
</script>

<svelte:element
    this={isLink ? "a" : "button"}
    role={isLink ? "link" : "button"}
    type={!isLink ? type : undefined}
    {...restProps}
    {href}
    disabled={!isLink && disabled ? true : undefined}
    aria-disabled={isLink && disabled ? "true" : undefined}
    class={["button", className]}
    data-design={design}
    data-size={size}
    data-bold={bold || undefined}
    {onclick}>
    {#if iconOnRight}
        {@render children?.()}
    {/if}
    {#if icon}
        <Icon {icon} --icon-size="1.5em" />
    {/if}
    {#if !iconOnRight}
        {@render children?.()}
    {/if}
</svelte:element>

<style>
    .button {
        --_color: var(--secondary-300);
        --_background: transparent;
        --_border: var(--secondary-300);
        --_hover-color: var(--secondary-950);
        --_hover-background: var(--secondary-50);

        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        padding: 0.75rem;

        color: var(--_color);
        text-decoration: none;
        background-color: var(--_background);
        border: 2px solid var(--_border);
        border-radius: var(--radius-normal);
        box-shadow: var(--shadow-normal);

        transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;
        transition-timing-function: var(--transition-easing);
        transition-duration: var(--transition-duration);

        cursor: pointer;
        user-select: none;

        &:hover {
            color: var(--_hover-color);
            background-color: var(--_hover-background);
            border-color: var(--_hover-background);
        }
    }

    .button[data-design="primary-filled-dark"] {
        --_color: var(--primary-300);
        --_background: var(--primary-950);
        --_border: var(--primary-950);
        --_hover-background: var(--primary-50);
    }

    .button[data-design="primary-filled"] {
        --_color: var(--primary-950);
        --_background: var(--primary-300);
        --_border: var(--primary-300);
        --_hover-background: var(--primary-50);
    }

    .button[data-design="secondary-filled"] {
        --_color: var(--secondary-950);
        --_background: var(--secondary-300);
        --_border: var(--secondary-300);
    }

    .button[data-design="dark-small"] {
        --_color: var(--background-300);
        --_border: var(--background-300);
        gap: 0.25rem;
        padding: 0.25rem;
    }

    .button[data-design="danger"] {
        --_color: var(--danger-300);
        --_border: var(--danger-300);
        --_hover-color: var(--danger-950);
        --_hover-background: var(--danger-50);
    }

    .button:is([disabled], [aria-disabled="true"]) {
        --_color: var(--background-50);
        --_background: var(--background-800);
        --_border: var(--background-800);
        pointer-events: none;
        opacity: 35%;
    }

    .button[data-bold] {
        font-weight: 600;
    }

    .button[data-size="small"] {
        gap: 0.5rem;
        padding: 0.375rem;
        font-size: var(--font-size-small);
    }
</style>
