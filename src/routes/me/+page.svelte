<script lang="ts">
    import type { ActionData, PageData } from "./$types.js";
    import { enhance, type SubmitFunction } from "$app/forms";
    import Button from "#lib/components/Button.svelte";
    import Card from "#lib/components/Card.svelte";
    import Divider from "#lib/components/Divider.svelte";
    import EmptyState from "#lib/components/EmptyState.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import Link from "#lib/components/Link.svelte";
    import ModCard from "#lib/components/ModCard.svelte";
    import RejectedModRow from "#lib/components/RejectedModRow.svelte";
    import TabPage from "#lib/components/TabPage.svelte";
    import Tabs from "#lib/components/Tabs.svelte";
    import Field from "#lib/components/ui/Field.svelte";
    import TextInput from "#lib/components/ui/TextInput.svelte";

    interface Props {
        data: PageData;
        form: ActionData;
    }

    let { data, form = $bindable() }: Props = $props();

    let submitting = $state(false);

    // a published mod with an update in review is listed in both tabs
    const published = $derived(data.mods.accepted.filter((mod) => mod.versions.length > 0));
    const inReview = $derived(data.mods.pending.filter((mod) => mod.versions.length > 0));
    const rejected = $derived(data.mods.rejected.filter((mod) => mod.versions.length > 0));

    const updatable = $derived(
        [...published, ...inReview, ...rejected]
            .filter((mod, i, all) => all.findIndex((other) => other.id === mod.id) === i)
            .map((mod) => ({ id: mod.id, name: mod.versions[0].name }))
            .sort((a, b) => a.name.localeCompare(b.name)),
    );

    let modId = $state("");
    let link = $state("");

    // this should work like 90% of the time
    const linkedMod = $derived.by(() => {
        if (!URL.canParse(link)) {
            return undefined;
        }

        const file = new URL(link).pathname.split("/").pop() ?? "";
        const id = decodeURIComponent(file).replace(/\.geode$/, "");

        return updatable.find((mod) => mod.id === id);
    });

    $effect(() => {
        if (linkedMod) {
            modId = linkedMod.id;
        }
    });

    // both forms share the link, so it carries over when switching tabs
    const submit: SubmitFunction = () => {
        form = null;
        submitting = true;
        return async ({ result, update }) => {
            await update({ reset: false });
            if (result.type === "success") {
                link = "";
            }
            submitting = false;
        };
    };
</script>

<svelte:head>
    <title>Your mods | Geode</title>
    <meta name="description" content="Manage your existing mods" />
</svelte:head>

{#snippet linkField(label: string)}
    <Field label="Link to the .geode file">
        {#snippet input(id, describedBy)}
            <div class="submit-row | with-sidebar">
                <TextInput
                    class="not-sidebar"
                    {id}
                    type="url"
                    name="download_link"
                    required
                    value={link}
                    oninput={(e) => (link = e.currentTarget.value)}
                    placeholder="https://github.com/you/your-mod/releases/download/v1.0.0/you.your-mod.geode"
                    aria-describedby={describedBy} />
                <Button class="sidebar" type="submit" bold design="primary-filled" disabled={submitting}>
                    {label}
                </Button>
            </div>
        {/snippet}
    </Field>
{/snippet}

{#snippet newModForm()}
    <form method="POST" action="?/upload_mod" class="stack" use:enhance={submit}>
        {@render linkField("Submit mod")}
        {#if linkedMod}
            <p class="hint" role="status">
                This file looks like an update to {linkedMod.name}. Submit it from the Update a mod tab instead.
            </p>
        {/if}
    </form>
{/snippet}

<Card padding="var(--gap-big)">
    <div class="stack" style:--stack-gap="var(--gap-big)">
        <section class="stack" aria-labelledby="submit-mod">
            <h2 id="submit-mod">Submit a mod</h2>
            {#if form?.success}
                <InfoBox type="info">{form.kind === "update" ? "Update submitted." : "Mod submitted."}</InfoBox>
            {:else if form?.message}
                <InfoBox type="error">{form.message}</InfoBox>
            {/if}
            {#if updatable.length > 0}
                <Tabs>
                    <TabPage name="New mod" id="new-mod" icon="geode">
                        {@render newModForm()}
                    </TabPage>
                    <TabPage name="Update a mod" id="update-mod" icon="time-update">
                        <form method="POST" action="?/upload_mod" class="stack" use:enhance={submit}>
                            <input type="hidden" name="kind" value="update" />
                            <Field label="Mod to update" hint="Search by id or name">
                                {#snippet input(id, describedBy)}
                                    <TextInput
                                        {id}
                                        name="mod_id"
                                        list="updatable-mods"
                                        required
                                        autocomplete="off"
                                        spellcheck="false"
                                        pattern={updatable.map((mod) => mod.id.replaceAll(".", "\\.")).join("|")}
                                        title="Choose one of your mods from the list"
                                        placeholder="you.your-mod"
                                        value={modId}
                                        oninput={(e) => (modId = e.currentTarget.value)}
                                        aria-describedby={describedBy} />
                                    <datalist id="updatable-mods">
                                        {#each updatable as mod (mod.id)}
                                            <option value={mod.id}>{mod.name}</option>
                                        {/each}
                                    </datalist>
                                {/snippet}
                            </Field>
                            {@render linkField("Submit update")}
                        </form>
                    </TabPage>
                </Tabs>
            {:else}
                {@render newModForm()}
            {/if}
            <p class="hint">
                Please check the <Link href="https://docs.geode-sdk.org/mods/guidelines">Mod Guidelines</Link>
                before submitting. Vibecoded mods are generally against the Mod Guidelines.
                <br />
                If you are submitting a closed-source mod, please invite a member of the Geode Team to read the mod's source
                code.
            </p>
        </section>

        <Divider />

        <section class="stack" style:--stack-gap="var(--gap-normal)" aria-labelledby="your-mods">
            <h2 id="your-mods">Your mods</h2>
            <Tabs>
                <TabPage name={`Published (${published.length})`} id="published" icon="verified">
                    <div class="stack">
                        {#each published as mod (mod.id)}
                            <ModCard style="list" {mod} version={mod.versions[0]} />
                        {:else}
                            <EmptyState
                                icon="verified"
                                title="No published mods yet"
                                hint="You don't have any published mods yet. Paste a link above to send your first one for review.">
                                {#snippet action()}
                                    <Link href="https://docs.geode-sdk.org/">Learn how to make a mod</Link>
                                {/snippet}
                            </EmptyState>
                        {/each}
                    </div>
                </TabPage>
                <TabPage name={`In review (${inReview.length})`} id="in-review" icon="time">
                    <div class="stack">
                        {#each inReview as mod (mod.id)}
                            <ModCard style="list" {mod} version={mod.versions[0]} />
                        {:else}
                            <EmptyState
                                icon="time"
                                title="Nothing in review"
                                hint="Mods you submit wait here until an index admin reviews them." />
                        {/each}
                    </div>
                </TabPage>
                <TabPage name={`Rejected (${rejected.length})`} id="rejected" icon="rejected">
                    <div class="stack">
                        {#each rejected as mod (mod.id)}
                            <RejectedModRow {mod} version={mod.versions[0]} />
                        {:else}
                            <EmptyState
                                icon="rejected"
                                title="No rejected mods"
                                hint="You don't have any rejected mods, congrats!" />
                        {/each}
                    </div>
                </TabPage>
            </Tabs>
        </section>
    </div>
</Card>

<style>
    .submit-row {
        --sidebar-flex-basis: auto;
        --sidebar-content-min: 60%;
        --sidebar-gap: var(--gap-small);

        /* the button takes the input's height */
        align-items: stretch;
    }
</style>
