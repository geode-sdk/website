<script lang="ts">
    import Waves from "#lib/components/Waves.svelte";

    // TODO: FAQs in other languages
    import allFaqs from "#lib/data/faqs-en.json";
    import { getNewGDUpdateWasReleased } from "#lib";
    import QuestionNav from "#lib/components/faq/QuestionNav.svelte";
    import QuestionList from "#lib/components/faq/QuestionList.svelte";

    const newGDUpdate = getNewGDUpdateWasReleased();
    // The update categories are only shown if we're in emergency mode
    const faqs = allFaqs.filter((faq) => {
        switch (faq.id) {
            case "new-gd-update-geode-broken":
                return newGDUpdate?.geodeStatus === "fully-broken";
            case "new-gd-update-geode-released":
                return newGDUpdate?.geodeStatus === "just-updated";
            default:
                return true;
        }
    });
</script>

<svelte:head>
    <title>Frequently Asked Questions</title>
    <meta name="description" content="Frequently Asked Questions (FAQ) about Geode and modding Geometry Dash" />
</svelte:head>

<Waves type="top" />

<div class="gutter">
    <h1 class="page-title">Frequently Asked Questions</h1>

    <div class="layout | with-sidebar">
        <div class="nav | sidebar">
            <QuestionNav {faqs} />
        </div>
        <div class="not-sidebar">
            <QuestionList {faqs} />
        </div>
    </div>
</div>

<style>
    .layout {
        --sidebar-flex-basis: 20rem;
        --sidebar-gap: var(--gap-small);
    }

    .nav {
        position: sticky;
        top: 5rem;
        display: none;
        max-height: 65vh;
        overflow-y: auto;
    }

    @media (min-width: 768px) {
        .nav {
            display: block;
        }
    }
</style>
