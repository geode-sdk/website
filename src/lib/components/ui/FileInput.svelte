<script lang="ts">
    import type { HTMLInputAttributes } from "svelte/elements";
    import Icon from "../Icon.svelte";

    type Size = "normal" | "small";
    type Props = {
        files?: FileList;
        id: string;
        size?: Size;
    } & Omit<HTMLInputAttributes, "type" | "id" | "size">;

    let { files = $bindable(), id, size = "normal", ...restProps }: Props = $props();
</script>

<div class="file-input | cluster">
    <label for={id} data-size={size}>
        <Icon icon="attachment" --icon-size="1.5em" />
    </label>
    <input bind:files {id} class="visually-hidden" type="file" {...restProps} />
    {#if files && files.length > 0}
        <span
            class="truncate"
            title={files.length === 1 ? files[0].name : Array.from(files, (f) => f.name).join(", ")}>
            {files.length === 1 ? files[0].name : `${files.length} files selected`}
        </span>
    {/if}
</div>

<style>
    label {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--gap-small);
        padding: var(--gap-small);

        color: var(--background-300);
        border: 2px solid var(--background-300);
        border-radius: var(--radius-normal);
        box-shadow: var(--shadow-normal);

        transition-property: color, background-color, border-color;
        transition-timing-function: var(--transition-easing);
        transition-duration: var(--transition-duration);

        cursor: pointer;
        user-select: none;

        &:hover {
            color: var(--secondary-950);
            background-color: var(--secondary-50);
            border-color: var(--secondary-50);
        }

        &[data-size="small"] {
            gap: 0.5rem;
            padding: 0.375rem;
        }
    }

    span {
        max-width: 10rem;
        color: var(--background-300);
        font-size: var(--font-size-small);
    }
</style>
