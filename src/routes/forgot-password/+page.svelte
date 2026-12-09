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
    import type { ActionData } from "./$types.js";

    interface Props {
        form: ActionData;
    }

    const { form }: Props = $props();

    let loading = $state(false);
</script>

<svelte:head>
    <title>Reset your password | Geode</title>
    <meta name="description" content="Get a link to reset your password" />
</svelte:head>

<section class="forgot">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack">
            <h2>Reset your password</h2>
            <LoadingOverlay size="small" {loading}>
                <div class="stack" style:--stack-gap="var(--gap-normal)">
                    {#if form?.success}
                        <InfoBox type="info">
                            If {form.email} belongs to an account, a reset link is on its way. It works for 30 minutes.
                            <br />
                            If you can't see the email, check spam, or request another link in a few minutes.
                        </InfoBox>
                    {:else}
                        <p>Enter the email you signed up with. We'll send you a link to set a new password.</p>
                        {#if form?.message}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/request"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update({ reset: false });
                                    loading = false;
                                };
                            }}>
                            <fieldset class="stack" disabled={loading} style:--stack-gap="var(--gap-normal)">
                                <Field label="Email">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="email"
                                            name="email"
                                            autocomplete="email"
                                            placeholder="you@example.com"
                                            value={form?.email ?? ""}
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Button type="submit" bold design="primary-filled">Send reset link</Button>
                            </fieldset>
                        </form>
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
    .forgot {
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
