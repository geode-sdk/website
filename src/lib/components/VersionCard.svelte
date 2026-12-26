<script lang="ts">
    import { serverTimestampToAgoString, serverTimestampToDateString, abbreviateNumber, formatNumber } from "#lib";
    import type { ServerMod } from "#lib/api/models/mod.js";
    import type { ServerModVersion } from "#lib/api/models/mod-version.js";
    import { forgeActionsName, forgeIcon, forgeRunUrl } from "#lib/forge.js";
    import Icon from "./Icon.svelte";
    import Label from "./Label.svelte";
    import Link from "./Link.svelte";
    import VersionCards from "./VersionCards.svelte";
    import Button from "./Button.svelte";

    interface Props {
        mod: ServerMod;
        version: ServerModVersion;
    }

    let { mod, version }: Props = $props();
</script>

<article class="version">
    <div class="stack">
        <Link href={`/mods/${mod.id}?version=${version.version}`}>
            <h2>{version.version}</h2>
        </Link>
        {#if version.created_at}
            <span class="card-info | with-icon" title={serverTimestampToDateString(version.created_at)}>
                <Icon icon="time" />{"Released " + serverTimestampToAgoString(version.created_at)}
            </span>
        {/if}
        <span class="card-info | with-icon" title="{formatNumber(version.download_count)} downloads">
            <Icon icon="download" />
            {abbreviateNumber(version.download_count)} downloads
        </span>
        <span class="card-info | with-icon wide">
            <Icon icon="geode" />
            Minimum Geode version: <Label icon="geode" design="gray">
                {version.geode}
            </Label>
        </span>
        <span class="card-info | with-icon short">
            <Icon icon="geode" />
            {version.geode}
        </span>
        {#if version.provenance}
            {@const p = version.provenance}
            <span class="card-info | with-icon" title={`Built from ${p.git_ref} at ${p.commit_sha.slice(0, 7)}`}>
                <Icon icon={forgeIcon(p.provider)} />
                Published via
                <Link href={forgeRunUrl(p.provider, p.repository, p.run_id)} newTab={true}>
                    {forgeActionsName(p.provider)}
                </Link>
            </span>
        {/if}
        <span class="card-info | with-icon wide">
            <VersionCards gd={version.gd} longForm={true} />
        </span>
        <span class="card-info | with-icon short">
            <VersionCards gd={version.gd} longForm={false} />
        </span>
    </div>
    <div class="stack">
        <Button href={version.download_link} icon="download" design="primary-filled">Download .geode file</Button>
        <Button href="/faq#how-do-i-manually-install-mods" icon="help">How to install</Button>
    </div>
</article>

<style>
    article.version {
        --link-color: var(--text-50);
        --link-decoration: none;

        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 0.5rem;

        padding: 0.75rem;
        border-radius: 0.5rem;
        background-color: color-mix(in srgb, var(--background-500) 25%, transparent);

        h2 {
            margin: 0;
            font-family: var(--font-heading);
            color: var(--accent-300);
        }
    }

    .card-info {
        & > :global(.icon) {
            --icon-size: 1.2em;
            color: var(--secondary-300);
            transition-duration: var(--transition-duration);
        }

        &.wide {
            display: none;
        }

        &.short {
            display: inherit;
        }

        @media screen and (min-width: 600px) {
            &.wide {
                display: inherit;
            }

            &.short {
                display: none;
            }
        }
    }
</style>
