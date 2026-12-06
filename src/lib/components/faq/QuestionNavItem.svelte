<script lang="ts">
    import type { Faq } from "#lib/types/faq.ts";
    import { smoothScrollToElement } from "#lib/smooth-scroll.ts";
    import Card from "../Card.svelte";

    interface Props {
        faq: Faq;
    }

    const { faq }: Props = $props();

    const smoothScroll = (e: MouseEvent): void => {
        e.preventDefault();
        const a = e.currentTarget! as HTMLAnchorElement;

        const hash = a.getAttribute("href") ?? "";

        const target = document.querySelector(hash);
        if (!target) {
            return;
        }

        smoothScrollToElement(target as HTMLElement);
        const url = new URL(window.location.href);
        url.hash = hash;
    };
</script>

<Card semitransparent --card-background="color-mix(in oklab, var(--background-300) 10%, transparent)">
    <div class="flow">
        <h2>{faq.category}</h2>
        <ul role="list" class="stack">
            {#each faq.questions as { id, question } (id)}
                <li>
                    <a id={`faq-nav-link-${id}`} href={`#${id}`} onclick={(e) => smoothScroll(e)}>
                        {question}
                    </a>
                </li>
            {/each}
        </ul>
    </div>
</Card>

<style>
    h2 {
        color: var(--accent-300);
        font-size: var(--font-size-large);
    }

    ul {
        --stack-gap: var(--gap-tiny);
    }

    a {
        display: block;
        padding: var(--gap-tiny);
        color: inherit;
        text-decoration: none;
        border: 3px solid transparent;
        border-radius: var(--radius-normal);
        transition-property: background-color, border-color;
        transition-duration: var(--transition-duration);
        transition-timing-function: var(--transition-easing);
        cursor: pointer;

        &:hover {
            background-color: color-mix(in oklab, var(--primary-300) 50%, transparent);
            border-color: color-mix(in oklab, var(--primary-300) 50%, transparent);
        }
    }
</style>
