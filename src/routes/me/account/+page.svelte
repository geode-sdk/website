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
    const totpSetup = $derived(form && "setup" in form ? form.setup : undefined);
    const recoveryCodes = $derived(form && "recovery_codes" in form ? form.recovery_codes : undefined);
    let copiedRecoveryCodes = $state(false);
    const copyRecoveryCodes = async () => {
        if (!recoveryCodes) return;
        await navigator.clipboard.writeText(recoveryCodes.join("\n"));
        copiedRecoveryCodes = true;
        setTimeout(() => (copiedRecoveryCodes = false), 2000);
    };
    const totpStatus = $derived(self.totp_enabled ? "On" : totpSetup ? "Setting up" : "Off");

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
                            If you unlink your GitHub account, you'll sign in with {self.email} and your password. You can link GitHub again later.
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

        <section class="stack" aria-labelledby="two-factor">
            <h2 id="two-factor">Two-factor authentication</h2>

            <Rollover name="account" open={openOn("totp") || openOn("recovery_codes")}>
                {#snippet summary()}{@render row("Authenticator app", totpStatus)}{/snippet}
                {#if self.totp_enabled}
                    <div class="stack">
                        {#if recoveryCodes}
                            <InfoBox type="warning">
                                Save these recovery codes somewhere safe. Each one works once, if you lose access to
                                your authenticator app.
                                <br />
                                <strong>This is the only time you will see them.</strong>
                            </InfoBox>
                            <ol class="recovery-codes" aria-label="Recovery codes">
                                {#each recoveryCodes as code (code)}
                                    <li>{code}</li>
                                {/each}
                            </ol>
                            <Button
                                type="button"
                                icon={copiedRecoveryCodes ? "confirm" : "clipboard"}
                                onclick={copyRecoveryCodes}>
                                {copiedRecoveryCodes ? "Copied" : "Copy codes"}
                            </Button>
                        {/if}
                        <form method="POST" action="?/regenerate_recovery_codes" class="stack" use:enhance>
                            {#if form?.action === "recovery_codes" && "message" in form}
                                <InfoBox type="error">{form.message}</InfoBox>
                            {/if}
                            <p class="hint">
                                You have {self.recovery_codes_remaining ?? 0} unused recovery
                                {self.recovery_codes_remaining === 1 ? "code" : "codes"}. Getting new ones replaces all
                                of them.
                            </p>
                            <Field label="Authentication code">
                                {#snippet input(id, describedBy)}
                                    <TextInput
                                        {id}
                                        name="code"
                                        autocomplete="one-time-code"
                                        autocapitalize="off"
                                        spellcheck="false"
                                        required
                                        aria-describedby={describedBy} />
                                {/snippet}
                            </Field>
                            <Button type="submit" bold design="primary-filled">Get new recovery codes</Button>
                        </form>
                        <Divider />
                        <form method="POST" action="?/disable_totp" class="stack" use:enhance>
                            {@render message("totp", "")}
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
                            <Field
                                label="Authentication code"
                                hint="A code from your authenticator app, or a recovery code.">
                                {#snippet input(id, describedBy)}
                                    <TextInput
                                        {id}
                                        name="code"
                                        autocomplete="one-time-code"
                                        autocapitalize="off"
                                        spellcheck="false"
                                        required
                                        aria-describedby={describedBy} />
                                {/snippet}
                            </Field>
                            <Button type="submit" bold design="danger">Turn off two-factor authentication</Button>
                        </form>
                    </div>
                {:else if !hasEmail}
                    <p class="hint">Set up email login before turning on two-factor authentication.</p>
                {:else if totpSetup}
                    <form method="POST" action="?/confirm_totp" class="stack" use:enhance>
                        {@render message("totp", "")}
                        <p class="hint">
                            Scan the QR code with an authenticator app, or use the link / secret below. Then, enter the code from the authenticator app. This QR code expires in 30 minutes.
                        </p>
                        <img class="qr-code" src={totpSetup.qr} alt="QR code for your authenticator app" />
                        <Button href={totpSetup.url} icon="view">Open in authenticator app</Button>
                        <span class="setting | with-sidebar">
                            <span class="setting-label | sidebar">Setup key</span>
                            <code class="setup-key | not-sidebar">{totpSetup.secret}</code>
                        </span>
                        <input type="hidden" name="secret" value={totpSetup.secret} />
                        <input type="hidden" name="url" value={totpSetup.url} />
                        <Field label="Authentication code">
                            {#snippet input(id, describedBy)}
                                <TextInput
                                    {id}
                                    name="code"
                                    inputmode="numeric"
                                    autocomplete="one-time-code"
                                    required
                                    minlength={6}
                                    maxlength={6}
                                    pattern={"[0-9]{6}"}
                                    aria-describedby={describedBy} />
                            {/snippet}
                        </Field>
                        <Button type="submit" bold design="primary-filled">Turn on two-factor authentication</Button>
                    </form>
                {:else}
                    <InfoBox type="warning">
                        Configuring an autenticator app will log you out of all active sessions.
                    </InfoBox>
                    <form method="POST" action="?/start_totp" class="stack" use:enhance>
                        {@render message("totp", "Two-factor authentication turned off.")}
                        <p class="hint">
                            Ask for a code from an authenticator app whenever you sign in with your email and password.
                        </p>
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
                        <Button type="submit" bold design="primary-filled">Set up</Button>
                    </form>
                {/if}
            </Rollover>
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

    .qr-code {
        display: block;
        inline-size: min(12rem, 100%);
        padding: var(--gap-small);
        background-color: white;
        border-radius: var(--radius-normal);
        image-rendering: pixelated;
    }

    .setup-key {
        overflow-wrap: anywhere;
    }

    .recovery-codes {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
        gap: var(--gap-small) var(--gap-normal);
        margin: 0;
        padding: 0;
        list-style: none;
        font-family: var(--font-monospace);
    }
</style>
