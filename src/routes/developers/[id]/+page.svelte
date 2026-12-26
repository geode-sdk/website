<script lang="ts">
    import { enhance } from "$app/forms";
    import type { PageData, ActionData } from "./$types.js";
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import DevRoleChip from "#lib/components/DevRoleChip.svelte";
    import EmptyState from "#lib/components/EmptyState.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import ModCard from "#lib/components/ModCard.svelte";
    import ProfileHeader from "#lib/components/ProfileHeader.svelte";

    interface Props {
        data: PageData;
        form: ActionData;
    }

    let { data, form }: Props = $props();

    const developer = $derived(data.developer);
    const isAdmin = $derived(data.loggedInUser?.admin || false);
    const isSelf = $derived(data.loggedInUser?.id === developer.id);
    const hasRoles = $derived(developer.verified || developer.admin);
</script>

<svelte:head>
    <title>{developer.display_name}'s profile | Geode</title>
    <meta name="description" content="{developer.display_name}'s developer profile on the Geode index" />
    {#if developer.github_id !== null}
        <meta name="og:image" content="https://avatars.githubusercontent.com/u/{developer.github_id}" />
    {/if}
    <meta name="og:image:width" content="100" />
    <meta name="og:image:height" content="100" />
</svelte:head>

{#snippet roles()}
    {#if developer.verified}
        <DevRoleChip type="verified" />
    {/if}
    {#if developer.admin}
        <DevRoleChip type="admin" />
    {/if}
{/snippet}

<div class="profile | stack">
    <ProfileHeader {developer} badges={hasRoles ? roles : undefined} />

    {#if isAdmin}
        <Card padding="var(--gap-big)">
            <form method="POST" action="?/modify_user" class="stack" use:enhance>
                <h2>Modify user</h2>
                {#if form?.success}
                    <InfoBox type="info">Developer updated.</InfoBox>
                {:else if form?.message}
                    <InfoBox type="error">{form.message}</InfoBox>
                {/if}
                <div class="cluster" style:--cluster-gap="var(--gap-big)">
                    <div class="form-control">
                        <input type="checkbox" checked={developer.verified} name="verified" id="modify-verified" />
                        <label for="modify-verified">Verified</label>
                    </div>
                    <div class="form-control">
                        <input
                            type="checkbox"
                            checked={developer.admin}
                            disabled={isSelf}
                            aria-describedby={isSelf ? "modify-admin-hint" : undefined}
                            name="admin"
                            id="modify-admin" />
                        <label for="modify-admin">Admin</label>
                    </div>
                    <Button type="submit" size="small">Update</Button>
                </div>
                {#if isSelf}
                    <p id="modify-admin-hint" class="hint">You can't change your own admin status.</p>
                {/if}
            </form>
        </Card>
    {/if}

    <Card padding="var(--gap-big)">
        <section class="stack" style:--stack-gap="var(--gap-normal)" aria-labelledby="top-mods">
            <h2 id="top-mods">Top mods</h2>
            {#if data.error}
                <InfoBox type="error">Couldn't load this developer's mods: {data.error.message}</InfoBox>
            {:else if data.mods && data.mods.count > 0}
                <div class="stack">
                    {#each data.mods.data as mod (mod.id)}
                        <ModCard style="list" {mod} version={mod.versions[0]} />
                    {/each}
                </div>
                <Button href="/mods?developer={developer.username}">See all mods by {developer.display_name}</Button>
            {:else}
                <EmptyState
                    icon="geode"
                    title="No published mods"
                    hint="{developer.display_name} hasn't published any mods yet." />
            {/if}
        </section>
    </Card>
</div>

<style>
    .profile {
        --stack-gap: var(--gap-normal);

        inline-size: min(50rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }
</style>
