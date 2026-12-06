<script lang="ts">
    import type { ServerDeveloper } from "#lib/api/models/base.ts";
    import Link from "#lib/components/Link.svelte";
    import DevRoleChip from "#lib/components/DevRoleChip.svelte";
    import DeveloperAvatar from "#lib/components/DeveloperAvatar.svelte";

    interface Props {
        developer: ServerDeveloper;
    }

    let { developer }: Props = $props();
</script>

<div class="aside">
    <div class="left-side">
        <Link href="developers/{developer.id}">
            <div class="link-container">
                <DeveloperAvatar {developer} size={50} />
                <div>
                    <p class="display-name">{developer.display_name}</p>
                    <p class="username">
                        {developer.username} ({developer.id})
                    </p>
                </div>
            </div>
        </Link>
    </div>
    <div class="right-side">
        {#if developer.verified}
            <DevRoleChip iconOnly={true} type="verified" />
        {/if}
        {#if developer.admin}
            <DevRoleChip iconOnly={true} type="admin" />
        {/if}
    </div>
</div>

<style>
    .aside {
        --link-color: var(--text-50);
        --link-decoration: none;
        --card-base-color: var(--background-500);
        --card-icon-base-color: var(--secondary-300);

        background-color: color-mix(in srgb, var(--card-base-color) 15%, transparent);

        display: flex;
        gap: var(--gap-small);
        align-items: center;
        justify-content: space-between;

        padding: var(--gap-normal);
        border-radius: var(--radius-normal);

        transition: background-color var(--transition-duration);

        &:has(:global(a:hover)) {
            background-color: color-mix(in srgb, var(--card-base-color) 40%, transparent);
        }
    }

    .left-side {
        flex-grow: 0;
        flex-shrink: 5;
    }

    .right-side {
        display: flex;
        justify-content: flex-end;
        gap: var(--gap-small);
        flex-grow: 5;
    }

    .link-container {
        display: flex;
        gap: var(--gap-small);
    }

    .display-name {
        font-size: var(--font-size-large);
    }

    .username {
        font-size: var(--font-size-small);
    }
</style>
