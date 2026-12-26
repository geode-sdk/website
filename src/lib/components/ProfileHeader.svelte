<script lang="ts">
    import type { Snippet } from "svelte";
    import type { ServerDeveloper } from "#lib/api/models/base.ts";
    import Card from "./Card.svelte";
    import DeveloperAvatar from "./DeveloperAvatar.svelte";

    interface Props {
        developer: Pick<ServerDeveloper, "display_name" | "username" | "github_id">;
        /** shown under the username, e.g. role chips */
        badges?: Snippet;
        /** shown on the right, e.g. sign out */
        actions?: Snippet;
    }

    const { developer, badges, actions }: Props = $props();
</script>

<Card padding="var(--gap-big)" cubeJump>
    <header class="cluster">
        <div class="identity | cluster">
            <DeveloperAvatar {developer} />
            <div class="details | stack">
                <div>
                    <h1 class="truncate" title={developer.display_name}>{developer.display_name}</h1>
                    <p class="username">@{developer.username}</p>
                </div>
                {#if badges}
                    <div class="cluster">{@render badges()}</div>
                {/if}
            </div>
        </div>
        {@render actions?.()}
    </header>
</Card>

<style>
    header {
        --cluster-justify: space-between;
        --cluster-gap: var(--gap-normal);
    }

    .identity {
        --cluster-gap: var(--gap-big);

        flex-wrap: nowrap;
        min-inline-size: 0;

        /** makes it look less off-center, since the bottom is flat, thanks Alpha! */
        & > :global(.avatar) {
            translate: 0 -0.25rem;
        }
    }

    .details {
        min-inline-size: 0;
    }

    h1 {
        font-size: var(--font-size-heading);
        line-height: 1.1;
        color: var(--text-50);
    }

    .username {
        color: var(--text-300);
    }
</style>
