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
    <title>Register | Geode</title>
    <meta name="description" content="Create an account" />
</svelte:head>

<section class="login">
    <Card padding="var(--gap-big)" cubeJump>
        <div class="stack">
            <h2>Create an account</h2>
            <LoadingOverlay size="small" {loading}>
                <div class="stack" style:--stack-gap="var(--gap-normal)">
                    <Button icon="github" href="/login/github/start" onclick={() => (loading = true)}>
                        Continue with GitHub
                    </Button>
                    <Divider />
                    {#if form?.success}
                        <InfoBox type="info">
                            We sent a confirmation link to {form.email}. Open it within 30 minutes to finish creating
                            your account.
                        </InfoBox>
                    {:else}
                        {#if form?.message}
                            <InfoBox type="error">{form.message}</InfoBox>
                        {/if}
                        <form
                            method="POST"
                            action="?/register"
                            use:enhance={() => {
                                loading = true;
                                return async ({ update }) => {
                                    await update({ reset: false });
                                    loading = false;
                                };
                            }}>
                            <fieldset class="stack" disabled={loading} style:--stack-gap="var(--gap-normal)">
                                <Field
                                    label="Username"
                                    hint="Letters, numbers and single hyphens, up to 39 characters.">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="text"
                                            name="username"
                                            autocomplete="username"
                                            value={form?.username ?? ""}
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Field label="Email">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="email"
                                            name="email"
                                            autocomplete="email"
                                            value={form?.email ?? ""}
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Field label="Password" hint="At least 8 characters.">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="password"
                                            name="password"
                                            autocomplete="new-password"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Field label="Confirm password">
                                    {#snippet input(id, describedBy)}
                                        <TextInput
                                            {id}
                                            type="password"
                                            name="confirm-password"
                                            autocomplete="new-password"
                                            aria-describedby={describedBy} />
                                    {/snippet}
                                </Field>
                                <Button type="submit" bold design="primary-filled">Create account</Button>
                            </fieldset>
                        </form>
                    {/if}
                    <Divider />
                    <p class="back-to-login">
                        <Link href="login">Back to sign in</Link>
                    </p>
                </div>
            </LoadingOverlay>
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

    .back-to-login {
        text-align: center;
    }
</style>
