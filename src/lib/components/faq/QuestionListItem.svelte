<script lang="ts">
    import type { FaqQuestion } from "#lib/types/faq.ts";
    import Markdown from "svelte-exmarkdown";
    import Card from "../Card.svelte";
    import { getNewGDUpdateWasReleased } from "#lib";

    interface Props {
        question: FaqQuestion;
        alert?: boolean;
    }

    const newGDUpdate = getNewGDUpdateWasReleased();

    const { question, alert }: Props = $props();
    const md = $derived(question.answer.replace(/{RECENT_GD_UPDATE_VERSION}/g, newGDUpdate?.newGDVersion ?? "(N/A)"));
</script>

<div id={question.id} class="question" data-alert={alert || undefined}>
    <Card semitransparent>
        <h3>{question.question}</h3>
        <div class="answer | markdown">
            <Markdown {md} />
        </div>
    </Card>
</div>

<style>
    .question[data-alert] {
        --card-background: color-mix(in oklab, var(--primary-900) 60%, transparent);
    }

    .question:global(.highlight-scrolled) {
        --card-background: color-mix(in oklab, var(--secondary-700) 80%, transparent);
    }

    h3 {
        color: var(--accent-300);
    }

    .answer {
        padding-left: var(--gap-small);
        border-left: 4px solid var(--background-700);
    }

    .question:global(.highlight-scrolled) .answer {
        border-left-color: var(--primary-300);
    }
</style>
