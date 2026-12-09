<script lang="ts">
    import type { Snippet } from "svelte";
    import type { LayoutData } from "./$types.js";
    import { page } from "$app/state";
    import Button from "#lib/components/Button.svelte";
    import ProfileHeader from "#lib/components/ProfileHeader.svelte";

    interface Props {
        data: LayoutData;
        children?: Snippet;
    }

    const { data, children }: Props = $props();

    const sections = [
        { href: "/me", name: "Mods", icon: "geode" },
        { href: "/me/account", name: "Account", icon: "settings" },
    ] as const;
</script>

<div class="me | stack">
    <ProfileHeader developer={data.self}>
        {#snippet actions()}
            <form method="POST" class="cluster" style:--cluster-gap="var(--gap-small)">
                <Button formaction="/me?/logout" type="submit" size="small" icon="logout">Sign out</Button>
                <Button formaction="/me?/logout_all" type="submit" size="small" design="danger" icon="logout">
                    Sign out everywhere
                </Button>
            </form>
        {/snippet}
    </ProfileHeader>

    <nav class="cluster" aria-label="Profile sections">
        {#each sections as section}
            {@const current = page.url.pathname === section.href}
            <Button
                href={section.href}
                size="small"
                icon={section.icon}
                design={current ? "secondary-filled" : "hollow"}
                aria-current={current ? "page" : undefined}>
                {section.name}
            </Button>
        {/each}
    </nav>

    {@render children?.()}
</div>

<style>
    .me {
        --stack-gap: var(--gap-normal);

        inline-size: min(50rem, 100% - 2 * var(--gutter));
        margin-block: var(--gap-immense);
    }
</style>
