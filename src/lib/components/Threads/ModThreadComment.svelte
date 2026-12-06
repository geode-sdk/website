<script lang="ts">
    import { enhance, type SubmitFunction } from "$app/forms";
    import { serverTimestampToAgoString } from "#lib";
    import {
        type ServerModVersionThreadComment,
        type ServerModVersionThreadLock,
    } from "#lib/api/models/mod-version.ts";
    import { getUserContext } from "#lib/context/user.ts";
    import DevRoleChip from "../DevRoleChip.svelte";
    import Link from "../Link.svelte";
    import Button from "../Button.svelte";
    import Icon from "../Icon.svelte";
    import Textarea from "../ui/Textarea.svelte";
    import FileInput from "../ui/FileInput.svelte";
    import InfoBox from "../InfoBox.svelte";

    interface Props {
        comment: ServerModVersionThreadComment;
        version: string;
        lock: ServerModVersionThreadLock;
    }

    let { comment, version, lock }: Props = $props();

    const displayedComment = $derived(() => comment.comment.replaceAll("\n", "<br>"));

    const currentUser = $derived(getUserContext());
    const isAdmin = $derived(currentUser?.admin === true);
    const isAuthor = $derived(comment.author.id === currentUser?.id);
    const canModify = $derived(isAdmin || (isAuthor && lock !== "locked"));

    let editing = $state(false);
    let confirmingDelete = $state(false);
    let confirmingDeleteAttachmentId: number | null = $state(null);
    let error: string | null = $state(null);
    let submitting = $state(false);

    function submitHandler(
        failMessage: string,
        opts?: { onSuccess?: () => void; onFailure?: () => void },
    ): SubmitFunction {
        return () => {
            submitting = true;
            return async ({ result, update }) => {
                submitting = false;
                if (result.type === "failure") {
                    error = (result.data?.error as string) ?? failMessage;
                    opts?.onFailure?.();
                } else {
                    error = null;
                    opts?.onSuccess?.();
                    await update();
                }
            };
        };
    }
</script>

<div class="comment | with-sidebar">
    <div class="sidebar">
        <enhanced:img
            src={`https://avatars.githubusercontent.com/u/${comment.author.github_id}`}
            class="avatar"
            width="50"
            height="50"
            alt={`developer ${comment.author.display_name}`}></enhanced:img>
    </div>

    <div class="body | not-sidebar stack">
        <div class="header | cluster">
            <span class="author">
                <Link href={`/developers/${comment.author.id}`}>{comment.author.display_name}</Link>
            </span>
            {#if comment.author.admin}
                <DevRoleChip type="admin" iconOnly />
            {/if}
            {#if comment.author.verified}
                <DevRoleChip type="verified" iconOnly />
            {/if}
            <small class="time" title={new Date(comment.created_at).toLocaleString()}>
                &bull; {serverTimestampToAgoString(comment.created_at)}
            </small>
        </div>

        <div class="content | stack">
            {#if editing}
                <form
                    method="POST"
                    action="?/edit_comment"
                    class="edit-form | stack"
                    use:enhance={submitHandler("Failed to edit comment", { onSuccess: () => (editing = false) })}>
                    <input type="hidden" name="version" value={version} />
                    <input type="hidden" name="comment_id" value={comment.id} />
                    <Textarea name="comment" value={comment.comment} />
                    <div class="cluster">
                        <Button
                            type="submit"
                            size="small"
                            design="primary-filled"
                            disabled={submitting}
                            title="Save changes to this comment">
                            <Icon icon="confirm" />
                            Save
                        </Button>
                        <Button
                            type="button"
                            size="small"
                            design="hollow"
                            disabled={submitting}
                            title="Discard changes"
                            onclick={() => {
                                editing = false;
                                error = null;
                            }}>
                            <Icon icon="cancel" />
                            Cancel
                        </Button>
                    </div>
                </form>
            {:else}
                <div class="text">
                    {@html displayedComment()}
                </div>
            {/if}

            {#if comment.attachments.length > 0}
                <div class="attachments | cluster">
                    {#each comment.attachments as att (att.id)}
                        <div class="attachment">
                            <a href={att.url} target="_blank" rel="noopener noreferrer">
                                <img src={att.url} alt="attachment" />
                            </a>
                            {#if canModify}
                                {#if confirmingDeleteAttachmentId === att.id}
                                    <form
                                        method="POST"
                                        action="?/delete_attachment"
                                        class="attachment-confirm | attachment-overlay cluster"
                                        use:enhance={submitHandler("Failed to remove attachment", {
                                            onFailure: () => (confirmingDeleteAttachmentId = null),
                                        })}>
                                        <input type="hidden" name="version" value={version} />
                                        <input type="hidden" name="comment_id" value={comment.id} />
                                        <input type="hidden" name="attachment_id" value={att.id} />
                                        <button type="submit" data-danger disabled={submitting} title="Confirm delete">
                                            Yes
                                        </button>
                                        <button
                                            type="button"
                                            title="Cancel delete"
                                            onclick={() => (confirmingDeleteAttachmentId = null)}>
                                            No
                                        </button>
                                    </form>
                                {:else}
                                    <button
                                        type="button"
                                        class="attachment-remove | attachment-overlay"
                                        aria-label="remove attachment"
                                        title="Remove attachment"
                                        onclick={() => (confirmingDeleteAttachmentId = att.id)}>
                                        ✕
                                    </button>
                                {/if}
                            {/if}
                        </div>
                    {/each}
                </div>
            {/if}

            {#if canModify && !editing}
                <div class="actions | cluster">
                    {#if isAuthor}
                        <form
                            method="POST"
                            action="?/add_attachment"
                            enctype="multipart/form-data"
                            class="cluster"
                            use:enhance={submitHandler("Failed to upload attachment")}>
                            <input type="hidden" name="version" value={version} />
                            <input type="hidden" name="comment_id" value={comment.id} />
                            <FileInput
                                id={`mod-thread-comment-attachment-${comment.id}`}
                                name="files"
                                accept="image/*"
                                multiple
                                size="small" />
                            <Button
                                type="submit"
                                size="small"
                                design="hollow"
                                disabled={submitting}
                                title="Upload selected files as attachments">
                                <Icon icon="update" />
                                Attach
                            </Button>
                        </form>
                        <div class="divider"></div>
                        <Button
                            type="button"
                            size="small"
                            design="hollow"
                            title="Edit comment"
                            aria-label="Edit comment"
                            onclick={() => (editing = true)}>
                            <Icon icon="modify" />
                        </Button>
                    {/if}
                    {#if confirmingDelete}
                        <form
                            method="POST"
                            action="?/delete_comment"
                            class="joined"
                            use:enhance={submitHandler("Failed to delete comment", {
                                onFailure: () => (confirmingDelete = false),
                            })}>
                            <input type="hidden" name="version" value={version} />
                            <input type="hidden" name="comment_id" value={comment.id} />
                            <Button
                                type="submit"
                                size="small"
                                design="danger"
                                disabled={submitting}
                                title="Confirm delete"
                                aria-label="Confirm delete">
                                <Icon icon="confirm" />
                            </Button>
                            <Button
                                type="button"
                                size="small"
                                design="hollow"
                                title="Cancel delete"
                                aria-label="Cancel delete"
                                onclick={() => (confirmingDelete = false)}>
                                <Icon icon="cancel" />
                            </Button>
                        </form>
                    {:else}
                        <Button
                            type="button"
                            size="small"
                            design="danger"
                            title="Delete comment"
                            aria-label="Delete comment"
                            onclick={() => (confirmingDelete = true)}>
                            <Icon icon="delete" />
                        </Button>
                    {/if}
                </div>
            {/if}

            {#if error}
                <InfoBox type="error">{error}</InfoBox>
            {/if}
        </div>
    </div>
</div>

<style>
    .comment {
        --sidebar-flex-basis: 50px;
        --sidebar-gap: var(--gap-small);
    }

    .avatar {
        border-radius: var(--radius-small);
    }

    .author {
        color: var(--accent-300);
    }

    .time {
        color: var(--text-400);
        cursor: default;
    }

    .content {
        --stack-gap: var(--gap-tiny);
    }

    .edit-form {
        & :global(textarea) {
            min-height: 5rem;
        }
    }

    .text {
        max-width: 24rem;
        overflow-wrap: break-word;
        hyphens: auto;
    }

    .attachments {
        --cluster-align: flex-start;
        padding-top: 0.25rem;
    }

    .attachment {
        position: relative;

        & img {
            max-height: 8rem;
            border-radius: var(--radius-small);
        }
    }

    .attachment-overlay {
        position: absolute;
        top: 0.25rem;
        right: 0.25rem;
        background-color: var(--background-950);
        border-radius: var(--radius-small);
    }

    .attachment-confirm {
        --cluster-gap: var(--gap-tiny);
        padding-inline: 0.25rem;

        & button {
            padding: 0;
            color: var(--text-400);
            font-size: var(--font-size-small);
            background: none;
            border: 0;
            cursor: pointer;
        }

        & button[data-danger] {
            color: var(--danger-300);
        }
    }

    .attachment-remove {
        padding: 0 0.5rem;
        color: var(--danger-300);
        border: 0;
        cursor: pointer;
    }

    .actions {
        padding-top: 0.5rem;
    }

    .divider {
        width: 1px;
        height: 1.5rem;
        background-color: var(--background-300);
    }

    .joined {
        display: inline-flex;
        align-items: center;

        & > :global(.button:has(+ .button)) {
            border-start-end-radius: 0;
            border-end-end-radius: 0;
        }

        & > :global(.button + .button) {
            border-start-start-radius: 0;
            border-end-start-radius: 0;
            border-inline-start-width: 0;
        }
    }
</style>
