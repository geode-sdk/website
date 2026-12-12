<script lang="ts">
    import { enhance } from "$app/forms";
    import type { KnownIcon } from "#lib";
    import { PUBLISHER_EVENTS, type PublisherEvent } from "#lib/api/models/trusted-publisher.ts";
    import Button from "#lib/components/Button.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import SelectButton from "#lib/components/SelectButton.svelte";
    import Textarea from "#lib/components/ui/Textarea.svelte";

    interface Props {
        sourceUrl?: string | null;
        form: {
            action?: string;
            error?: string;
            values?: Record<string, unknown>;
        } | null;
    }

    let { sourceUrl, form }: Props = $props();

    const EVENT_ICONS: Record<PublisherEvent, KnownIcon> = {
        push: "event-push",
        release: "event-release",
        workflow_dispatch: "event-workflow_dispatch",
        schedule: "event-schedule",
        repository_dispatch: "event-repository_dispatch",
    };
    const DEFAULT_EVENTS: PublisherEvent[] = ["push", "release", "workflow_dispatch"];

    const checkedForm = $derived(form?.action === "add_publisher" ? form : null);
    const suggestedRepo = $derived(
        /github\.com\/([\w.-]+\/[\w.-]+)/.exec(sourceUrl ?? "")?.[1]?.replace(/\.git$/, "") ?? "",
    );

    let selectedEvents = $derived([
        ...((checkedForm?.values?.allowed_events as PublisherEvent[] | undefined) ?? DEFAULT_EVENTS),
    ]);

    const toggleEvent = (event: PublisherEvent) => {
        selectedEvents = selectedEvents.includes(event)
            ? selectedEvents.filter((e) => e !== event)
            : [...selectedEvents, event];
    };
</script>

<form method="POST" action="?/add_publisher" class="flow" use:enhance>
    <h2>Add a trusted publisher</h2>

    {#if checkedForm?.error}
        <InfoBox type="error">{checkedForm.error}</InfoBox>
    {/if}

    <div class="form-control">
        <label for="tp-repo">GitHub repository:</label>
        <input
            type="text"
            id="tp-repo"
            name="repository"
            required
            placeholder="owner/repo"
            pattern="[\w.\-]+/[\w.\-]+"
            value={checkedForm?.values?.repository ?? suggestedRepo} />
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
        <small>Inside <code>.github/workflows/</code></small>
    </div>

    <div class="form-control">
        <label for="tp-env">Environment <span class="optional">(optional)</span>:</label>
        <input
            type="text"
            id="tp-env"
            name="environment"
            maxlength="255"
            value={checkedForm?.values?.environment ?? ""} />
        <small>Only jobs in this GitHub environment can publish.</small>
    </div>

    <div class="form-control">
        <span class="label" id="tp-events-label">Allowed triggers:</span>
        <div class="events" role="group" aria-labelledby="tp-events-label">
            {#each PUBLISHER_EVENTS as event}
                <SelectButton
                    icon={EVENT_ICONS[event]}
                    selected={selectedEvents.includes(event)}
                    outsideState={true}
                    select={() => toggleEvent(event)}>
                    {event}
                </SelectButton>
            {/each}
        </div>
        {#each selectedEvents as event (event)}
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

    .events {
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
