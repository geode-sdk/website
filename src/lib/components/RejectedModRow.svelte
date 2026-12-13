<script lang="ts">
    import type { ServerSimpleMod } from "#lib/api/models/mod.ts";
    import type { ServerSimpleModVersion } from "#lib/api/models/mod-version.ts";
    import ModLogo from "./ModLogo.svelte";

    interface Props {
        mod: ServerSimpleMod;
        version: ServerSimpleModVersion;
    }

    const { mod, version }: Props = $props();
</script>

<a class="rejected-mod | with-sidebar" href={`/mods/${mod.id}?version=${version.version}`}>
    <div class="sidebar"><ModLogo {mod} {version} size="tiny" /></div>
    <div class="details | stack not-sidebar">
        <p class="name">{version.name} <span class="meta">v{version.version}</span></p>
        <p class="meta">{mod.id}</p>
        <p class="reason">{version.info ?? "The reviewer didn't leave a reason."}</p>
    </div>
</a>

<style>
    /* the same surface as ModCard, so the tabs look alike */
    .rejected-mod {
        --sidebar-flex-basis: auto;
        --sidebar-content-min: 60%;

        padding: 1rem;
        color: inherit;
        text-decoration: none;
        background-color: color-mix(in srgb, var(--background-500) 15%, transparent);
        border-radius: var(--radius-normal);
        transition: background-color var(--transition-duration) var(--transition-easing);

        &:hover {
            background-color: color-mix(in srgb, var(--background-500) 40%, transparent);
        }
    }

    .details {
        --stack-gap: 0.125rem;
    }

    .name {
        font-family: var(--font-heading);
        font-size: 1.15em;
        font-weight: 600;
        color: var(--text-50);
    }

    .meta {
        font-family: var(--font-body);
        font-size: var(--font-size-small);
        font-weight: 400;
        color: var(--text-400);
    }

    .reason {
        margin-block-start: var(--gap-small);
        padding: 0.625rem 0.75rem;
        font-size: var(--font-size-small);
        color: var(--primary-100);
        background-color: var(--primary-900);
        border-radius: var(--radius-small);
        white-space-collapse: preserve-breaks;
    }
</style>
