import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const icons = {
    error: "mdi:error",
    twitter: "mdi:twitter",
    discord: "simple-icons:discord",
    bluesky: "simple-icons:bluesky",
    docs: "mdi:file-document",
    github: "mdi:github",
    codeberg: "simple-icons:codeberg",
    download: "mdi:download",
    browse: "mdi:database-search",
    gd: "@:gd-icon",
    geode: "@:geode-icon",
    examples: "mdi:text-search",
    graph: "mdi:graph-line",
    windows: "mdi:microsoft-windows",
    mac: "@:apple-finder", // note: this used to be "mdi:apple". ios will use "mdi:apple" eventually
    android: "mdi:android",
    ios: "mdi:apple", // note: change to "mdi:apple" after some time
    linux: "mdi:linux",
    copyright: "mdi:copyright",
    help: "mdi:help-circle",
    warning: "mdi:warning-circle",
    up: "mdi:chevron-up",
    down: "mdi:chevron-down",
    left: "mdi:chevron-left",
    right: "mdi:chevron-right",
    one: "mdi:number-one-circle",
    two: "mdi:number-two-circle",
    three: "mdi:number-three-circle",
    four: "mdi:number-four-circle",
    home: "mdi:home",
    search: "mdi:search",
    time: "mdi:clock",
    "time-update": "mdi:update",
    sort: "mdi:sort",
    "sort-downloads": "mdi:sort-numeric-descending",
    "sort-recent": "mdi:sort-clock-descending",
    "sort-abc": "mdi:sort-alphabetical-ascending",
    "sort-cba": "mdi:sort-alphabetical-descending",
    tags: "mdi:tag",
    "tags-clear": "mdi:tag-off",
    filter: "mdi:filter",
    "filter-clear": "mdi:filter-off",
    featured: "mdi:star",
    status: "mdi:shield",
    verified: "mdi:shield-check",
    unverified: "mdi:shield-off",
    rejected: "mdi:shield-alert",
    view: "mdi:external-link",
    version: "mdi:source-branch",
    "view-grid": "mdi:view-comfy",
    "view-dual-list": "mdi:view-compact",
    "view-list": "mdi:view-list",
    description: "mdi:about",
    changelog: "mdi:history",
    modify: "mdi:pencil",
    publish: "mdi:rocket-launch",
    "event-push": "mdi:source-commit",
    "event-release": "mdi:tag",
    "event-workflow_dispatch": "mdi:play-circle",
    "event-schedule": "mdi:calendar-clock",
    "event-repository_dispatch": "mdi:webhook",
    update: "mdi:clock-edit",
    info: "mdi:about",
    web: "mdi:web",
    community: "mdi:account-group",
    image: "mdi:file-image",
    "image-missing": "mdi:file-image-remove",
    eye: "mdi:eye",
    account: "mdi:account-circle",
    settings: "mdi:cog",
    logout: "mdi:logout",
    admin: "mdi:security",
    clipboard: "mdi:content-copy",
    attachment: "mdi:paperclip",
    delete: "mdi:trash-can-outline",
    confirm: "mdi:check",
    cancel: "mdi:close",

    "tag-universal": "mdi:globe",
    "tag-gameplay": "mdi:gamepad-variant",
    "tag-editor": "mdi:hammer-wrench",
    "tag-offline": "mdi:offline",
    "tag-online": "mdi:cloud",
    "tag-enhancement": "mdi:magic",
    "tag-music": "mdi:music-note",
    "tag-interface": "mdi:interaction-tap",
    "tag-bugfix": "mdi:bug",
    "tag-utility": "mdi:wrench",
    "tag-performance": "mdi:clock-fast",
    "tag-customization": "mdi:paint-outline",
    "tag-content": "mdi:auto-stories",
    "tag-developer": "mdi:code-braces",
    "tag-gdps": "mdi:server",
    "tag-cheat": "mdi:domino-mask",
    "tag-paid": "mdi:attach-money",
    "tag-joke": "mdi:comedy",
    "tag-api": "mdi:api",
    "tag-modtober24": "mdi:clouds",
    "tag-modtober24winner": "mdi:trophy-variant-outline",
    "tag-modtober25": "mdi:exclamation-thick",
    "tag-modtober25winner": "mdi:trophy-variant-outline",
};
export type KnownIcon = keyof typeof icons;

export function iconForTag(tag: string): KnownIcon {
    const key = `tag-${tag}`;
    if (key in icons) {
        return key as KnownIcon;
    }
    return "tags";
}
export function serverTimestampToAgoString(timestamp: string): string | undefined {
    const stamp = Date.parse(timestamp);
    if (isNaN(stamp)) {
        return undefined;
    }
    return dayjs(new Date(stamp)).fromNow();
}
export function abbreviateNumber(num: number): string {
    return Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
        roundingMode: "trunc",
    }).format(num);
}
export function serverTimestampToDateString(timestamp: string): string | undefined {
    const stamp = Date.parse(timestamp);
    if (isNaN(stamp)) {
        return undefined;
    }
    return Intl.DateTimeFormat(undefined, {
        dateStyle: "full",
        timeStyle: "long",
    }).format(stamp);
}
export function formatNumber(num: number): string {
    return Intl.NumberFormat().format(num);
}

export type NewGDUpdateInfo = {
    /** The new version of GD, e.g. 2.2091 */
    newGDVersion: string;
    // previous version of GD where geode works, e.g. 2.2081
    oldGDVersion: string;
    /**
     * The status of Geode for the new update. `fully-broken` means that Geode
     * has not yet been ported at all; `just-updated` is for when Geode has
     * been released, but most mods are still broken (which the user should
     * probably know)
     */
    geodeStatus: "fully-broken" | "just-updated";
};
/**
 * Whenever a new GD update is released, everything breaks. The website is
 * preconfigured to deal with this; you just have to manually change this
 * function to return information about the new update
 */
export function getNewGDUpdateWasReleased(): NewGDUpdateInfo | undefined {
    // If no new update, change to `undefined`, if Geode fixed, change `geodeStatus`
    // return {
    //     newGDVersion: "2.2091",
    //     oldGDVersion: "2.2081",
    //     geodeStatus: "just-updated",
    // };
    return undefined;
}
