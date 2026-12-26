<script lang="ts">
    import type { ServerDeveloper } from "#lib/api/models/base.ts";

    interface Props {
        developer: Pick<ServerDeveloper, "display_name" | "github_id">;
        /** in CSS pixels */
        size?: number;
    }

    const { developer, size = 96 }: Props = $props();
</script>

<div class="avatar" style:--avatar-size="{size}px">
    {#if developer.github_id !== null}
        <span class="avatar-picture">
            <img
                src={`https://avatars.githubusercontent.com/u/${developer.github_id}?s=${size * 2}`}
                alt=""
                width={size}
                height={size} />
        </span>
    {:else}
        <span class="avatar-picture" data-initial aria-hidden="true">
            {developer.display_name.charAt(0).toUpperCase()}
        </span>
    {/if}
    <svg class="avatar-frame" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M89.95 31.9 L97 37 L79 97 L21 97 L3 37 L50 3 L57.05 8.1" />
    </svg>
</div>

<style>
    /* picture and frame share the one grid cell */
    .avatar {
        flex-shrink: 0;
        display: grid;
        inline-size: var(--avatar-size);
        aspect-ratio: 1;

        & > * {
            grid-area: 1 / 1;
            inline-size: 100%;
            block-size: 100%;
        }
    }

    .avatar-picture {
        background-color: var(--background-800);
        clip-path: polygon(50% 10.4%, 90% 39.4%, 74.5% 91%, 25.5% 91%, 10% 39.4%);

        & > img {
            inline-size: 85%;
            block-size: auto;
            margin-inline: auto;
            margin-block-start: 10%;
            object-fit: cover;
        }
    }

    .avatar-picture[data-initial] {
        display: grid;
        place-items: center;
        padding-block-start: 10%;
        font-family: var(--font-heading);
        font-size: calc(var(--avatar-size) / 3);
        font-weight: 700;
        color: var(--background-50);
    }

    .avatar-frame {
        overflow: visible;
        fill: none;
        stroke: var(--secondary-300);
        stroke-width: 4.5;
        stroke-linecap: round;
        stroke-linejoin: round;
    }
</style>
