<script lang="ts">
    import { enhance } from "$app/forms";
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import Divider from "#lib/components/Divider.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import Link from "#lib/components/Link.svelte";
    import LoadingOverlay from "#lib/components/LoadingOverlay.svelte";
    import type { ActionData, PageData } from "./$types.js";

    interface Props {
        data: PageData;
        form: ActionData;
    }

    const { data, form }: Props = $props();

    let loading = $state(false);
</script>

<svelte:head>
    <title>Confirm your new email | Geode</title>
    <meta name="description" content="Finish changing your account's email" />
</svelte:head>

<section class="verify">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack">
            <h2>Confirm your new email</h2>
            <LoadingOverlay size="small" {loading}>
                <div class="stack" style:--stack-gap="var(--gap-normal)">
                    {#if !data.hasToken}
                        <InfoBox type="error">
                            This link is incomplete or has expired. Open it from your email again, or send a new one
                            from your account settings.
                        </InfoBox>
                    {:else if !data.signedIn}
                        <p>Sign in to your account, then come back to this page to finish.</p>
                        <Button href="/login" bold design="primary-filled">Sign in</Button>
                    {:else}
                        <p>
                            Click the button below to switch your account to the new email. You'll be signed out on
                            every device, including this one.
                        </p>
                        {#if form?.message}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/verify"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update();
                                    loading = false;
                                };
                            }}>
                            <Button type="submit" bold design="primary-filled" disabled={loading}>
                                Change my email
                            </Button>
                        </form>
                    {/if}
                    <Divider />
                    <p class="send-again">
                        Link expired? <Link href="/me/account">Send a new one</Link>
                    </p>
                </div>
            </LoadingOverlay>
        </div>
    </Card>
</section>

<style>
    .verify {
        inline-size: min(26rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }

    form {
        display: grid;
    }

    .send-again {
        text-align: center;
    }
</style>
