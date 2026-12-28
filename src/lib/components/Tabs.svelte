<script module lang="ts">
    import type { KnownIcon } from "#lib";
    export type TabsContext = {
        tabs: Writable<{ id: string; name: string; icon: KnownIcon }[]>;
        selectedTab: Writable<string>;
    };
</script>

<script lang="ts">
    import type { Snippet } from "svelte";
    import { onDestroy, setContext } from "svelte";
    import { writable, type Writable } from "svelte/store";
    import TabList from "./TabList.svelte";
    interface Props {
        children?: Snippet;
    }

    let { children }: Props = $props();

    const tabs = writable<{ id: string; name: string; icon: KnownIcon }[]>([]);
    const selectedTab = writable("");

    setContext<TabsContext>("tabs", { tabs, selectedTab });

    const unsuscribe = tabs.subscribe((t) => {
        if (!t.some((tab) => tab.id === $selectedTab)) {
            $selectedTab = t.length ? t[0].id : "";
        }
    });
    onDestroy(() => unsuscribe());
</script>

<div class="tabs | stack">
    <TabList items={$tabs} bind:selected={$selectedTab} />
    <div class="pages">{@render children?.()}</div>
</div>

<style>
    .tabs {
        --stack-gap: var(--gap-normal);
    }
</style>
