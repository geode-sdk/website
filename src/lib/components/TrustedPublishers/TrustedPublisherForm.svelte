<script lang="ts">
    import { enhance } from "$app/forms";
    import type { ServerOidcProvider } from "#lib/api/models/trusted-publisher.ts";
    import { eventIcon, forgeIcon, parseForgeUrl } from "#lib/forge.ts";
    import Button from "#lib/components/Button.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import SelectButton from "#lib/components/SelectButton.svelte";
    import Textarea from "#lib/components/ui/Textarea.svelte";

    interface Props {
        providers: ServerOidcProvider[];
        sourceUrl?: string | null;
        form: {
            action?: string;
            error?: string;
            values?: Record<string, unknown>;
        } | null;
    }

    let { providers, sourceUrl, form }: Props = $props();

    const DEFAULT_EVENTS = ["push", "release", "workflow_dispatch"];

    const checkedForm = $derived(form?.action === "add_publisher" ? form : null);
    const sourceRepo = $derived(sourceUrl ? parseForgeUrl(sourceUrl) : null);

    let selectedProviderId = $derived(
        (checkedForm?.values?.provider as string | undefined) ?? sourceRepo?.provider ?? providers[0]?.id,
    );
    const provider = $derived(providers.find((p) => p.id === selectedProviderId) ?? providers[0]);

    const repositoryValue = $derived(
        (checkedForm?.values?.repository as string | undefined) ??
            (sourceRepo && sourceRepo.provider === provider?.id ? sourceRepo.repo : ""),
    );

    let selectedEvents = $derived([
        ...((checkedForm?.values?.allowed_events as string[] | undefined) ?? DEFAULT_EVENTS),
    ]);
    const activeEvents = $derived(selectedEvents.filter((e) => provider?.events.includes(e)));

    const toggleEvent = (event: string) => {
        selectedEvents = selectedEvents.includes(event)
            ? selectedEvents.filter((e) => e !== event)
            : [...selectedEvents, event];
    };
</script>

{#if provider}
<form method="POST" action="?/add_publisher" class="flow" use:enhance>
    <h2>Add a trusted publisher</h2>

    {#if checkedForm?.error}
        <InfoBox type="error">{checkedForm.error}</InfoBox>
    {/if}

    <input type="hidden" name="provider" value={provider.id} />
    {#if providers.length > 1}
        <div class="form-control">
            <span class="label" id="tp-provider-label">Provider:</span>
            <div class="choices" role="group" aria-labelledby="tp-provider-label">
                {#each providers as p (p.id)}
                    <SelectButton
                        icon={forgeIcon(p.id)}
                        selected={p.id === provider.id}
                        outsideState={true}
                        select={() => (selectedProviderId = p.id)}>
                        {p.name}
                    </SelectButton>
                {/each}
            </div>
        </div>
    {/if}

    <div class="form-control">
        <label for="tp-repo">{provider.name} repository:</label>
        <input
            type="text"
            id="tp-repo"
            name="repository"
            required
            placeholder="owner/repo"
            value={repositoryValue} />
    </div>

    <div class="form-control">
        <label for="tp-workflow">Workflow file:</label>
        <input
            type="text"
            id="tp-workflow"
            name="workflow_path"
            required
            placeholder="publish.yml"
            value={checkedForm?.values?.workflow_path ?? ""} />
        <small>Inside <code>{provider.workflow_dir}/workflows/</code></small>
    </div>

    {#if provider.supports_environments}
        <div class="form-control">
            <label for="tp-env">Environment <span class="optional">(optional)</span>:</label>
            <input
                type="text"
                id="tp-env"
                name="environment"
                maxlength="255"
                value={checkedForm?.values?.environment ?? ""} />
            <small>Only jobs in this {provider.name} environment can publish.</small>
        </div>
    {/if}

    <div class="form-control">
        <span class="label" id="tp-events-label">Allowed triggers:</span>
        <div class="choices" role="group" aria-labelledby="tp-events-label">
            {#each provider.events as event (event)}
                <SelectButton
                    icon={eventIcon(event)}
                    selected={activeEvents.includes(event)}
                    outsideState={true}
                    select={() => toggleEvent(event)}>
                    {event}
                </SelectButton>
            {/each}
        </div>
        {#each activeEvents as event (event)}
            <input type="hidden" name="allowed_events" value={event} />
        {/each}
    </div>

    <details open={!!checkedForm?.values?.patterns}>
        <summary>Restrict refs <span class="optional">(optional)</span></summary>
        <label for="tp-refs">One pattern per line. A trailing <code>*</code> matches a prefix.</label>
        <Textarea
            id="tp-refs"
            name="allowed_ref_patterns"
            rows={3}
            placeholder={"refs/tags/v*\nrefs/heads/main"}
            value={(checkedForm?.values?.patterns as string) ?? ""} />
    </details>

    <Button type="submit" design="secondary-filled">Add publisher</Button>
</form>
{:else}
    <InfoBox type="error">Couldn't load the list of supported providers.</InfoBox>
{/if}

<style>
    form {
        display: flex;
        flex-direction: column;
        align-items: flex-start;

        & > :global(section),
        & > details {
            align-self: stretch;
        }
    }

    .form-control {
        align-items: flex-start;
    }

    input {
        padding: 0.5rem;
        border: 1px solid var(--secondary-200);
        border-radius: 0.2rem;
        font-size: 1rem;
    }

    label,
    .label {
        font-size: 0.9rem;
    }

    small,
    .optional {
        font-size: 0.8rem;
        color: var(--text-400);
    }

    .choices {
        display: flex;
        flex-wrap: wrap;
        gap: var(--gap-tiny);
    }

    details {
        display: flex;
        flex-direction: column;
        gap: var(--gap-tiny);
    }

    summary {
        width: fit-content;
        font-size: var(--font-size-small);
        color: var(--secondary-300);
        cursor: pointer;
        border-radius: var(--radius-small);

        &:focus {
            outline: none;
        }
        &:focus-visible {
            outline: 2px solid var(--secondary-300);
            outline-offset: 2px;
        }
    }

    details[open] > summary {
        margin-bottom: var(--gap-tiny);
    }
</style>
