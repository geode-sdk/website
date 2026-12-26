<script lang="ts">
    import type { Snippet } from "svelte";

    import { getContext, onDestroy, onMount } from "svelte";
    import type { TabsContext } from "./Tabs.svelte";
    import type { KnownIcon } from "#lib";

    interface Props {
        name: string;
        id: string;
        icon: KnownIcon;
        children?: Snippet;
    }

    let { name, id, icon, children }: Props = $props();

    const { selectedTab, tabs } = getContext<TabsContext>("tabs");

    onMount(() => {
        $tabs = [...$tabs, { id, name, icon }];
    });

    // keep the tab button in step when the name or icon changes, e.g. a count in the name
    $effect(() => {
        const entry = { id, name, icon };
        tabs.update((tabs) => tabs.map((t) => (t.id === entry.id ? entry : t)));
    });

    onDestroy(() => {
        tabs.update((tabs) => tabs.filter((t) => t.id !== id));
    });
</script>

<article {id} class:selected={$selectedTab === id}>{@render children?.()}</article>

<style lang="css">
    article {
        transition-duration: var(--transition-duration);
    }
    article:not(.selected) {
        display: none;
        /* visibility: hidden;
        height: 0;
        overflow: hidden;
        opacity: 0%; */
    }
</style>
