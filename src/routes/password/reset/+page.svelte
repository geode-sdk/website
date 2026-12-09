<script lang="ts">
    import { enhance } from "$app/forms";
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import Divider from "#lib/components/Divider.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import Link from "#lib/components/Link.svelte";
    import LoadingOverlay from "#lib/components/LoadingOverlay.svelte";
    import Field from "#lib/components/ui/Field.svelte";
    import TextInput from "#lib/components/ui/TextInput.svelte";
    import type { ActionData, PageData } from "./$types.js";

    interface Props {
        data: PageData;
        form: ActionData;
    }

    const { data, form }: Props = $props();

    let loading = $state(false);
</script>

<svelte:head>
    <title>Set a new password | Geode</title>
    <meta name="description" content="Set a new password for your account" />
</svelte:head>

<section class="reset">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack">
            <h2>Set a new password</h2>
            <LoadingOverlay size="small" {loading}>
                <div class="stack" style:--stack-gap="var(--gap-normal)">
                    {#if form?.success}
                        <InfoBox type="info">Your password has been changed. Sign in with your new password.</InfoBox>
                        <Button href="/login" bold design="primary-filled">Sign in</Button>
                    {:else if data.hasToken}
                        {#if form?.message}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/reset"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update();
                                    loading = false;
                                };
                            }}>
                            <fieldset class="stack" disabled={loading} style:--stack-gap="var(--gap-normal)">
                                <Field label="New password" hint="At least 8 characters.">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="password"
                                            name="password"
                                            autocomplete="new-password"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Field label="Confirm new password">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="password"
                                            name="confirm-password"
                                            autocomplete="new-password"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Button type="submit" bold design="primary-filled">Save password</Button>
                            </fieldset>
                        </form>
                    {:else}
                        <InfoBox type="error">
                            This link is incomplete or has expired. Please try again.
                        </InfoBox>
                        <Button href="/forgot-password" bold design="primary-filled">Send a new reset link</Button>
                    {/if}
                    <Divider />
                    <p class="back-to-login">
                        <Link href="/login">Back to sign in</Link>
                    </p>
                </div>
            </LoadingOverlay>
        </div>
    </Card>
</section>

<style>
    .reset {
        inline-size: min(26rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }

    fieldset {
        margin: 0;
        padding: 0;
        border: 0;
        min-inline-size: 0;
    }

    .back-to-login {
        text-align: center;
    }
</style>
