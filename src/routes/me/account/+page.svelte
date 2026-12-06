<script lang="ts">
    import type { ActionData, PageData } from "./$types.js";
    import { enhance } from "$app/forms";
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import Divider from "#lib/components/Divider.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import Rollover from "#lib/components/Rollover.svelte";
    import Field from "#lib/components/ui/Field.svelte";
    import TextInput from "#lib/components/ui/TextInput.svelte";

    interface Props {
        data: PageData;
        form: ActionData;
    }

    const { data, form }: Props = $props();

    const self = $derived(data.self);
    const hasEmail = $derived(self.email !== null);
    const hasGitHub = $derived(self.github_id !== null);

    // reopen the row a submitted form came from, so its message shows in place
    const openOn = (action: string) => form?.action === action;
</script>

<svelte:head>
    <title>Account settings | Geode</title>
    <meta name="description" content="Manage how you sign in to Geode" />
</svelte:head>

{#snippet message(action: string, success: string)}
    {#if form?.action === action}
        {#if "success" in form}
            <InfoBox type="info">{success}</InfoBox>
        {:else if "message" in form}
            <InfoBox type="error">{form.message}</InfoBox>
        {/if}
    {/if}
{/snippet}

{#snippet row(label: string, value: string)}
    <span class="setting | with-sidebar">
        <span class="setting-label | sidebar">{label}</span>
        <span class="setting-value | not-sidebar truncate" title={value}>{value}</span>
    </span>
{/snippet}

<Card padding="var(--gap-big)">
    <div class="account | stack">
        <section class="stack" aria-labelledby="profile">
            <h2 id="profile">Profile</h2>
            <Rollover name="account" open={openOn("display_name")}>
                {#snippet summary()}{@render row("Display name", self.display_name)}{/snippet}
                <form method="POST" action="?/update_self" class="stack" use:enhance>
                    {@render message("display_name", "Display name saved.")}
                    <Field label="New display name" hint="2 to 64 letters and numbers.">
                        {#snippet input(id, describedBy)}
                            <TextInput
                                {id}
                                name="display_name"
                                value={self.display_name}
                                required
                                minlength={2}
                                maxlength={64}
                                aria-describedby={describedBy} />
                        {/snippet}
                    </Field>
                    <Button type="submit" bold design="primary-filled">Save display name</Button>
                </form>
            </Rollover>
        </section>

        <section class="stack" aria-labelledby="sign-in">
            <h2 id="sign-in">Sign-in methods</h2>

            {#if hasEmail}
                <Rollover name="account" open={openOn("email")}>
                    {#snippet summary()}{@render row("Email", self.email ?? "")}{/snippet}
                    <form method="POST" action="?/change_email" class="stack" use:enhance>
                        {@render message(
                            "email",
                            `Check ${form && "email" in form ? form.email : "your new address"} for a confirmation link.`,
                        )}
                        <Field label="New email">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="email"
                                    name="email"
                                    autocomplete="email"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Field label="Current password">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="password"
                                    autocomplete="current-password"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <p class="hint">
                            We'll send a link to the new address. Opening it changes your email and signs you out on
                            every device.
                        </p>
                        <Button type="submit" bold design="primary-filled">Send confirmation link</Button>
                    </form>
                </Rollover>
                <Divider />
                <Rollover name="account" open={openOn("password")}>
                    {#snippet summary()}{@render row("Password", "••••••••")}{/snippet}
                    <form method="POST" action="?/change_password" class="stack" use:enhance>
                        {@render message("password", "")}
                        <Field label="Current password">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="current_password"
                                    autocomplete="current-password"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Field label="New password" hint="At least 8 characters.">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="password"
                                    autocomplete="new-password"
                                    required
                                    minlength={8}
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Field label="Confirm new password">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="password_confirmation"
                                    autocomplete="new-password"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <p class="hint">You'll be signed out on every device, including this one.</p>
                        <Button type="submit" bold design="primary-filled">Change password</Button>
                    </form>
                </Rollover>
            {:else}
                <Rollover name="account" open={openOn("email")}>
                    {#snippet summary()}{@render row("Email", "Not set up")}{/snippet}
                    <form method="POST" action="?/setup_email" class="stack" use:enhance>
                        {@render message(
                            "email",
                            `Check ${form && "email" in form ? form.email : "your inbox"} for a confirmation link.`,
                        )}
                        <p class="hint">Add an email and password so you can sign in without GitHub.</p>
                        <Field label="Email">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="email"
                                    name="email"
                                    autocomplete="email"
                                    required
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
                                    required
                                    minlength={8}
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Field label="Confirm password">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="password_confirmation"
                                    autocomplete="new-password"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Button type="submit" bold design="primary-filled">Send confirmation link</Button>
                    </form>
                </Rollover>
            {/if}
            <Divider />
            {#if !hasGitHub}
                <Rollover name="account" open={openOn("github")}>
                    {#snippet summary()}{@render row("GitHub", "Not linked")}{/snippet}
                    <!-- don't enhance this it redirects to github -->
                    <form method="POST" action="?/link_github" class="stack">
                        {@render message("github", "GitHub unlinked.")}
                        <p class="hint">Link GitHub to sign in with it as well as with your email.</p>
                        <Button type="submit" bold icon="github" design="primary-filled">Link GitHub</Button>
                    </form>
                </Rollover>
            {:else if hasEmail}
                <Rollover name="account" open={openOn("github")}>
                    {#snippet summary()}{@render row("GitHub", "Linked")}{/snippet}
                    <form method="POST" action="?/unlink_github" class="stack" use:enhance>
                        {@render message("github", "GitHub unlinked.")}
                        <p class="hint">
                            You'll sign in with {self.email} and your password from now on. You can link GitHub again later.
                        </p>
                        <Field label="Password">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    type="password"
                                    name="password"
                                    autocomplete="current-password"
                                    required
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Button type="submit" bold design="danger">Unlink GitHub</Button>
                    </form>
                </Rollover>
            {:else}
                <Rollover name="account" open={false}>
                    {#snippet summary()}{@render row("GitHub", "Linked")}{/snippet}
                    <p class="hint">GitHub is your only way to sign in. Set up email login before unlinking it.</p>
                </Rollover>
            {/if}
        </section>
    </div>
</Card>

<style>
    .account {
        --stack-gap: var(--gap-large);
        --rollover-font-size: var(--font-size-normal);

        & form {
            max-inline-size: 26rem;
        }
    }

    .setting {
        --sidebar-flex-basis: 10rem;
        --sidebar-content-min: 50%;

        flex: 1 1 0;
        min-inline-size: 0;
    }

    .setting-label {
        color: var(--text-300);
    }
</style>
