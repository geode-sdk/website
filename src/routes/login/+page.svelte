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
    <title>Sign in | Geode</title>
    <meta name="description" content="Sign in" />
</svelte:head>

<section class="login">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack">
            {#if form?.mfa}
                <h2>Two-factor authentication</h2>
                <LoadingOverlay size="small" {loading}>
                    <div class="stack" style:--stack-gap="var(--gap-normal)">
                        {#if "message" in form}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/mfa"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update();
                                    loading = false;
                                };
                            }}>
                            <fieldset class="stack" disabled={loading} style:--stack-gap="var(--gap-normal)">
                                <Field
                                    label="Authentication code"
                                    hint="Enter the 6-digit code from your authenticator app, or one of your recovery codes.">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            name="code"
                                            autocomplete="one-time-code"
                                            autocapitalize="off"
                                            spellcheck="false"
                                            required
                                            autofocus
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Button type="submit" bold design="primary-filled">Verify</Button>
                            </fieldset>
                        </form>
                        <Divider />
                        <p class="signup">
                            <Link href="/login">Back to sign in</Link>
                        </p>
                    </div>
                </LoadingOverlay>
            {:else}
                <h2>Sign in</h2>
                <LoadingOverlay size="small" {loading}>
                    <div class="stack" style:--stack-gap="var(--gap-normal)">
                        <Button icon="github" href="/login/github/start" onclick={() => (loading = true)}>
                            Sign in with GitHub
                        </Button>
                        <Divider />
                        {#if form?.message}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/login"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update();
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
                                            placeholder="you@example.com"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Field label="Password">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="password"
                                            name="password"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <p class="forgot">
                                    <Link href="/forgot-password">Forgot password?</Link>
                                </p>
                                <Button type="submit" bold design="primary-filled">Sign in</Button>
                            </fieldset>
                        </form>
                        <Divider />
                        <p class="signup">
                            <Link href="register">Create an account</Link>
                        </p>
                    </div>
                </LoadingOverlay>
            {/if}
        </div>
    </Card>
</section>

<style>
    .login {
        inline-size: min(26rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }

    fieldset {
        margin: 0;
        padding: 0;
        border: 0;
        min-inline-size: 0;
    }

    .signup {
        text-align: center;
    }

    .forgot {
        text-align: end;
        font-size: var(--font-size-small);
    }
</style>
