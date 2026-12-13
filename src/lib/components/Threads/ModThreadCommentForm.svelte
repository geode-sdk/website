<script lang="ts">
    import { enhance } from "$app/forms";
    import { getContext } from "svelte";
    import Button from "../Button.svelte";
    import Icon from "../Icon.svelte";
    import Textarea from "../ui/Textarea.svelte";
    import FileInput from "../ui/FileInput.svelte";
    import type { ActionData } from "../../../routes/mods/[id]/$types";
    import InfoBox from "../InfoBox.svelte";

    interface Props {
        version: string;
    }
    let { version }: Props = $props();

    const textareaOnKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || e.shiftKey) {
            return;
        }

        const submitButton = document.querySelector("#mod-thread-new-comment-form button[type='submit']") as
            HTMLButtonElement | undefined;
        submitButton?.click();
    };

    const actionData = getContext<() => ActionData | null>("ActionData");

    let submitting = $state(false);
</script>

<div class="composer | stack">
    <form
        id="mod-thread-new-comment-form"
        method="POST"
        action="?/comment"
        enctype="multipart/form-data"
        class="stack"
        use:enhance={() => {
            submitting = true;
            return async ({ update }) => {
                submitting = false;
                await update();
            };
        }}>
        <input type="hidden" name="version" value={version} />
        <div class="input">
            <Textarea
                onkeydown={textareaOnKeyDown}
                name="comment"
                id="mod-thread-comment"
                placeholder="Enter your new comment here" />
        </div>
        <div class="toolbar | cluster">
            <small>Press Enter to post. Press Shift + Enter to go on a new line.</small>
            <div class="cluster">
                <FileInput id="mod-thread-comment-files" name="files" accept="image/*" multiple size="small" />
                <Button type="submit" size="small" design="primary-filled" disabled={submitting}>
                    <Icon icon="update" />
                    Post
                </Button>
            </div>
        </div>
    </form>
    {#if actionData()?.action === "comment" && actionData()?.error}
        <InfoBox type="error">{actionData()?.error}</InfoBox>
    {/if}
    {#if actionData()?.action === "comment" && actionData()?.attachmentError}
        <InfoBox type="warning">{actionData()?.attachmentError}</InfoBox>
    {/if}
</div>

<style>
    .composer {
        width: 100%;
    }

    form {
        --stack-gap: 0;
    }

    .input {
        max-height: 15rem;

        & :global(textarea) {
            height: 100%;
            min-height: 7.5rem;
            max-height: 15rem;
            border-bottom-width: 0;
            border-end-start-radius: 0;
            border-end-end-radius: 0;
        }
    }

    .toolbar {
        --cluster-justify: space-between;
        padding: 0.5rem;
        /* continues the Textarea above it */
        background-color: var(--background-900);
        border: 1px solid var(--background-700);
        border-top-width: 0;
        border-end-start-radius: var(--radius-normal);
        border-end-end-radius: var(--radius-normal);
    }
</style>
