<script lang="ts">
    import type { ServerModVersionThreadComment, ServerModVersionThreadLock } from "#lib/api/models/mod-version.ts";
    import type { Paginated } from "#lib/api/index-repository.ts";
    import ModThreadComment from "./ModThreadComment.svelte";
    import Pagination from "../Pagination.svelte";

    interface Props {
        comments: Paginated<ServerModVersionThreadComment>;
        version: string;
        lock: ServerModVersionThreadLock;
        page: number;
        perPage: number;
        onChangePage: (page: number) => void;
    }

    let { comments, version, lock, page, perPage, onChangePage }: Props = $props();
</script>

<div class="comments | stack">
    <Pagination
        label="comments"
        labelOne="comment"
        {perPage}
        total={comments.count}
        pageCount={comments.data.length}
        {page}
        select={onChangePage} />
    {#each comments.data as comment (comment.id)}
        <div class="comment">
            <ModThreadComment {comment} {version} {lock} />
        </div>
    {/each}
</div>

<style>
    .comments {
        --stack-gap: var(--gap-normal);
    }

    .comment {
        padding-bottom: var(--gap-normal);
        border-bottom: 2px solid var(--background-800);
    }
</style>
