<script lang="ts">
    import Button from "#lib/components/Button.svelte";
    import Icon from "#lib/components/Icon.svelte";
    import Image from "#lib/components/Image.svelte";
    import InfoBox from "#lib/components/InfoBox.svelte";
    import Link from "#lib/components/Link.svelte";
    import Waves from "#lib/components/Waves.svelte";
    import { onMount } from "svelte";
    import type { PageData } from "./$types.js";
    import CodeExample from "#lib/components/CodeExample.svelte";
    import { bash } from "svelte-highlight/languages";
    import { getNewGDUpdateWasReleased } from "#lib";
    import { detectPlatform, type Platform } from "#lib/platform.js";
    import NewGDUpdateAlert from "#lib/components/NewGDUpdateAlert.svelte";
    import Ad from "#lib/components/Ad.svelte";
    import Card from "#lib/components/Card.svelte";
    import TabList from "#lib/components/TabList.svelte";

    interface Props {
        data: PageData;
    }

    let { data }: Props = $props();

    let latestVersion = $derived(data.loader_tag);
    let latestLauncher = $derived(`v${data.launcher_tag}`);
    let latestIOSLauncher = $derived(`v${data.ios_launcher_tag}`);

    const createVersionString = (platform: "windows" | "mac" | "android" | "linux"): string => {
        if (!latestVersion) return "";

        let filename = "";
        switch (platform) {
            case "linux":
            case "windows":
                filename = `geode-installer-${latestVersion}-win.exe`;
                break;
            case "mac":
                filename = `geode-installer-${latestVersion}-mac.pkg`;
                break;
            case "android":
                filename = `geode-launcher-${latestLauncher}.apk`;
                break;
        }
        if (platform === "android") {
            if (!data.launcher_tag) return "https://github.com/geode-sdk/android-launcher/releases/latest";
            const nonV = latestLauncher.substring(1);
            return `https://github.com/geode-sdk/android-launcher/releases/download/${nonV}/${filename}`;
        } else {
            const nonV = latestVersion.substring(1);
            return `https://cdn.geode-sdk.org/geode/${nonV}/${filename}`;
        }
    };

    let curPlatform: Platform = $derived(data.platform);

    onMount(() => {
        curPlatform = detectPlatform(window.navigator.userAgent);
    });

    const platforms = $derived([
        {
            id: "windows",
            name: "Windows",
            icon: "windows",
            label: "Download for Windows",
            href: createVersionString("windows"),
        },
        { id: "mac", name: "macOS", icon: "mac", label: "Download for macOS", href: createVersionString("mac") },
        {
            id: "android",
            name: "Android",
            icon: "android",
            label: "Download for Android",
            href: createVersionString("android"),
        },
        {
            id: "ios",
            name: "iOS",
            icon: "ios",
            label: "Open the iOS guide",
            href: "https://github.com/geode-sdk/ios-launcher/blob/main/INSTALL.md",
        },
        {
            id: "linux",
            name: "Linux",
            icon: "linux",
            label: "Download Windows installer",
            href: createVersionString("linux"),
        },
    ] as const);

    const current = $derived(platforms.find((p) => p.id === curPlatform) ?? platforms[0]);

    let recentGDUpdate = getNewGDUpdateWasReleased();
    const gdUpdateBroken = recentGDUpdate?.geodeStatus === "fully-broken";

    const linuxScript = "curl -o- 'https://geode-sdk.org/install/linux.sh' | bash";
    let copyLabel = $state("Copy");

    const copyLinuxScript = async () => {
        try {
            await navigator.clipboard.writeText(linuxScript);
            copyLabel = "Copied";
        } catch {
            copyLabel = "Failed";
        }
        setTimeout(() => (copyLabel = "Copy"), 2000);
    };
</script>

<Waves type="top" />

<svelte:head>
    <title>Install Geode</title>
    <meta name="description" content="Install Geode on Windows, macOS, Android, and iOS" />
</svelte:head>

<div class="page-container">
    <section class="main-content install | page-column stack" id="content-container">
        {#if gdUpdateBroken}
            <NewGDUpdateAlert />
        {/if}

        <div class="layout | with-sidebar">
            <div class="sidebar">
                <Card padding="var(--gap-big)" cubeJump={!gdUpdateBroken}>
                    <div class="stack" style:--stack-gap="var(--gap-normal)">
                        <div>
                            <h1>Install Geode</h1>
                            {#if !data.error}
                                <p>Latest version: <em>{latestVersion}</em></p>
                            {/if}
                        </div>
                        <TabList items={platforms} bind:selected={curPlatform} label="Platform" />
                        {#if recentGDUpdate && gdUpdateBroken}
                            <InfoBox type="warning">
                                Geode only works on Geometry Dash <em>{recentGDUpdate.oldGDVersion}</em> right now. If your
                                game is crashing, uninstall Geode for now.
                            </InfoBox>
                        {/if}
                        {#if data.error}
                            <InfoBox type="error">
                                Couldn't find the latest version. You can still download
                                <Link href="https://github.com/geode-sdk/geode/releases/latest">Geode</Link> or
                                <Link href="https://github.com/geode-sdk/android-launcher/releases/latest">
                                    the Android launcher
                                </Link> from GitHub, or follow
                                <Link href="https://github.com/geode-sdk/ios-launcher/blob/main/INSTALL.md">
                                    the iOS guide
                                </Link>.
                            </InfoBox>
                        {:else}
                            <Button design="primary-filled" bold icon={current.icon} href={current.href}>
                                {current.label}
                            </Button>
                            {#if curPlatform === "android" && data.launcher_tag}
                                <p class="hint">Latest launcher version: {latestLauncher}</p>
                            {:else if curPlatform === "ios" && data.ios_launcher_tag}
                                <p class="hint">Latest launcher version: {latestIOSLauncher}</p>
                            {/if}
                        {/if}
                        {#if curPlatform === "mac"}
                            <InfoBox type="warning">
                                The macOS installer only works with the
                                <Link href="https://store.steampowered.com/app/322170/Geometry_Dash/" newTab>
                                    Steam
                                </Link>
                                version of Geometry Dash.
                            </InfoBox>
                        {:else if curPlatform === "ios"}
                            <InfoBox type="warning">You need a computer to install Geode on iOS.</InfoBox>
                        {/if}
                    </div>
                </Card>
                <div class="mobile-ad | stack" style:--stack-align="center">
                    <Ad placementName="mobile_mpu" />
                </div>
            </div>
            <div class="not-sidebar">
                <Card padding="var(--gap-big)">
                    <ol role="list" class="stack" style:--stack-gap="var(--gap-big)">
                        <li class="stack" style:--stack-gap="var(--gap-normal)">
                            <h2 class="with-icon"><Icon icon="one" /> Install Geode for {current.name}</h2>
                            {#if curPlatform === "linux"}
                                <p>Run this command in a terminal:</p>
                                <div class="command | with-sidebar">
                                    <div class="not-sidebar">
                                        <CodeExample code={linuxScript} language={bash} />
                                    </div>
                                    <Button class="sidebar" size="small" icon="clipboard" onclick={copyLinuxScript}>
                                        {copyLabel}
                                    </Button>
                                </div>
                                <p>
                                    Or use the Windows installer, which needs <em>Wine</em>
                                </p>
                                <ul>
                                    <li>Your linux filesystem is on the <em>Z:</em> drive.</li>
                                    <li>
                                        In Steam, set the launch options for Geometry Dash to
                                        <code>WINEDLLOVERRIDES="xinput1_4=n,b" %command%</code>
                                    </li>
                                </ul>
                                <p><Link href="/faq#how-do-i-install-geode-on-linux">Read the Linux FAQ</Link></p>
                            {:else if curPlatform === "android"}
                                <ul>
                                    <li>Install the Geode launcher.</li>
                                    <li>Open Geometry Dash through the launcher.</li>
                                </ul>
                            {:else if curPlatform === "ios"}
                                <ul>
                                    <li>Have your computer and your iPhone or iPad ready.</li>
                                    <li>Follow the installation guide on GitHub.</li>
                                </ul>
                            {:else}
                                <ul>
                                    <li>Run the installer you downloaded.</li>
                                    <li>Open Geometry Dash.</li>
                                </ul>
                            {/if}
                        </li>

                        <li class="stack" style:--stack-gap="var(--gap-normal)">
                            <h2 class="with-icon"><Icon icon="two" /> Open Geode</h2>
                            <p>
                                Once you have <em>installed Geode</em>, you should see a new button in the bottom row of
                                the main menu.
                            </p>
                            <p>Clicking this button brings you to the Geode Menu.</p>
                            <Image name="main-menu" alt="The main menu, showing the Geode button" />
                            <div class="cluster">
                                <Button size="small" icon="help" href="/faq#i-cant-see-the-geode-button">
                                    I can't see the Geode button!
                                </Button>
                            </div>
                        </li>

                        <li class="stack" style:--stack-gap="var(--gap-normal)">
                            <h2 class="with-icon"><Icon icon="three" /> Manage your mods</h2>
                            <p>
                                The first page you see is the <em>list of mods you currently have installed</em>. Use
                                the toggles to quickly <em>enable/disable</em> any mods, or click <em>View</em> for further
                                options like editing mod settings and uninstalling.
                            </p>
                            <Image name="main-page" alt="The Geode menu" />
                            <div class="cluster">
                                <Button size="small" icon="help" href="/faq#how-do-i-change-mod-settings">
                                    How do I change mod settings?
                                </Button>
                                <Button size="small" icon="help" href="/faq#how-do-i-update-mods">
                                    How do I update mods?
                                </Button>
                                <Button size="small" icon="help" href="/faq#how-do-i-uninstall-mods">
                                    How do I uninstall mods?
                                </Button>
                            </div>
                        </li>

                        <li class="stack" style:--stack-gap="var(--gap-normal)">
                            <h2 class="with-icon"><Icon icon="four" /> Find new mods</h2>
                            <p>
                                The other pages - <em>Featured</em>, <em>Download</em>, and <em>Recent</em> are dedicated
                                to finding new mods.
                            </p>
                            <p>
                                You can <em>search</em> for specific mods by name, or use the <em>filter menu</em> to
                                search by <em>tags</em> or <em>developers</em>.
                            </p>
                            <Image name="download-page" alt="The download tab of the Geode menu" />
                            <Image
                                name="filter-menu"
                                alt="The search filters, with a list of tags and a developer name field" />
                            <div class="cluster">
                                <Button size="small" icon="help" href="/faq#why-cant-i-find-certain-mods">
                                    Why can't I find a certain Mod?
                                </Button>
                            </div>
                        </li>
                    </ol>
                </Card>
            </div>
        </div>

        <Ad placementName="vertical_sticky" />
    </section>
</div>

<style>
    .page-container {
        inline-size: 100%;
    }

    .install {
        --page-max-size: 37rem;
        --stack-gap: var(--gap-normal);

        margin-inline: auto;
    }

    @media (min-width: 1280px) {
        .install {
            --page-max-size: 56rem;
        }
    }

    .layout {
        --sidebar-flex-basis: 20rem;
        --sidebar-content-min: 60%;
    }

    /* leave some space for ads */
    .mobile-ad:has(:global(div:not(:empty))) {
        margin-block: var(--gap-large);
    }

    .command {
        --sidebar-flex-basis: auto;
        --sidebar-gap: var(--gap-small);

        align-items: stretch;
    }

    h2 {
        --icon-color: var(--background-300);

        font-size: var(--font-size-large);
    }

    ul {
        margin: 0;
        padding-inline-start: 1.25rem;
    }

    code {
        overflow-wrap: anywhere;
    }
</style>
