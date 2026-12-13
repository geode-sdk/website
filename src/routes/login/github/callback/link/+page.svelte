<script lang="ts">
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import type { PageData } from "./$types.js";

    interface Props {
        data: PageData;
    }

    const { data }: Props = $props();
</script>

<svelte:head>
    <title>Link GitHub | Geode</title>
</svelte:head>

<section class="link-github">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack" style:--stack-gap="var(--gap-normal)">
            <h2>Link GitHub</h2>
            <InfoBox type="error">{data.message}</InfoBox>
            <Button href="/me/account" bold design="primary-filled">Back to account settings</Button>
        </div>
    </Card>
</section>

<style>
    .link-github {
        inline-size: min(26rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }
</style>
