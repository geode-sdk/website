<script lang="ts" generics="T extends string">
    import type { KnownIcon } from "#lib";
    import Button from "./Button.svelte";

    interface Props {
        items: readonly { id: T; name: string; icon: KnownIcon }[];
        selected: T | undefined;
        label?: string;
    }
    let { items, selected = $bindable(), label }: Props = $props();
</script>

<div class="cluster" role="group" aria-label={label}>
    {#each items as item (item.id)}
        <Button
            size="small"
            icon={item.icon}
            design={selected === item.id ? "secondary-filled" : "hollow"}
            aria-pressed={selected === item.id}
            onclick={() => (selected = item.id)}>
            {item.name}
        </Button>
    {/each}
</div>
