<script lang="ts">
    import Waves from "#lib/components/Waves.svelte";
    import GeodeMarkdown from "#lib/components/GeodeMarkdown.svelte";
    import Card from "#lib/components/Card.svelte";
    import ppolicy from "#lib/data/geode-bot-pp.md?raw";
</script>

<svelte:head>
    <title>Geode Discord Bot Privacy Policy</title>
    <meta name="description" content="Privacy policy covering data collected through Geode and its website" />
</svelte:head>

<Waves type="top" />

<div class="gutter">
    <h1 class="page-title">Geode Discord Bot Privacy Policy</h1>
    <section class="center | markdown">
        <Card>
            <GeodeMarkdown source={ppolicy} />
        </Card>
    </section>
</div>
