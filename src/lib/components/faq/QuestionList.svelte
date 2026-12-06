<script lang="ts">
    import type { Faq } from "#lib/types/faq.ts";
    import QuestionListItem from "./QuestionListItem.svelte";

    interface Props {
        faqs: Faq[];
    }

    const { faqs }: Props = $props();
</script>

<div class="categories | flow">
    {#each faqs as faq}
        <section class="stack">
            <h2>{faq.category}</h2>
            {#each faq.questions as question (question.id)}
                <QuestionListItem
                    {question}
                    alert={faq.category === "new-gd-update-geode-broken" ||
                        faq.category === "new-gd-update-geode-released"} />
            {/each}
        </section>
    {/each}
</div>

<style>
    .categories {
        --flow-size: var(--gap-normal);
    }
</style>
