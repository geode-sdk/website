<script lang="ts">
    import Button from "$lib/components/Button.svelte";
    import Column from "$lib/components/Column.svelte";
    import FlyIntoView from "$lib/components/FlyIntoView.svelte";
    import Gap from "$lib/components/Gap.svelte";
    import Icon from "$lib/components/Icon.svelte";
    import Image from "$lib/components/Image.svelte";
    import InfoBox from "$lib/components/InfoBox.svelte";
    import Link from "$lib/components/Link.svelte";
    import Rollover from "$lib/components/Rollover.svelte";
    import Row from "$lib/components/Row.svelte";
    import Waves from "$lib/components/Waves.svelte";
    import { onMount } from "svelte";
    import type { PageData } from "./$types.js";
    import CodeExample from "$lib/components/CodeExample.svelte";
    import { bash } from "svelte-highlight/languages";
    import { getNewGDUpdateWasReleased } from "$lib";
    import NewGDUpdateAlert from "$lib/components/NewGDUpdateAlert.svelte";
    import Ad from "$lib/components/Ad.svelte";

    interface Props {
        data: PageData;
    }

    let { data }: Props = $props();

    // Until server returns this, we're doing it manually
    let latestVersion = $derived(data.loader_tag);
    let latestLauncher = $derived(`v${data.launcher_tag}`);
    let latestIOSLauncher = $derived(`v${data.ios_launcher_tag}`);
    let showAllPlatforms = $state(false);
    let curPlatform: "windows" | "mac" | "android" | "linux" | "ios" | "unknown" | undefined = $state(undefined);

    let recentGDUpdate = getNewGDUpdateWasReleased();

    const copyLinuxScript = () => {
        navigator.clipboard.writeText("curl -o- 'https://geode-sdk.org/install/linux.sh' | bash");
    };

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
            const nonV = latestLauncher.substring(1);
            return `https://github.com/geode-sdk/android-launcher/releases/download/${nonV}/${filename}`;
        } else {
            const nonV = latestVersion.substring(1);
            return `https://cdn.geode-sdk.org/geode/${nonV}/${filename}`;
        }
    };

    onMount(() => {
        if (window.navigator.userAgent.includes("Windows")) {
            curPlatform = "windows";
        } else if (window.navigator.userAgent.includes("Macintosh")) {
            curPlatform = "mac";
        } else if (window.navigator.userAgent.includes("Android")) {
            curPlatform = "android";
        } else if (window.navigator.userAgent.includes("Linux")) {
            curPlatform = "linux";
        } else if (window.navigator.userAgent.includes("iPhone") || window.navigator.userAgent.includes("iPad")) {
            curPlatform = "ios";
        } else {
            curPlatform = "unknown";
            showAllPlatforms = true;
        }
    });
</script>

<Waves type="top" />
<Gap size="large" />

<svelte:head>
    <title>Install Geode</title>
    <meta name="description" content="Install Geode on Windows, macOS, Android, and iOS" />
</svelte:head>

<div class="page-container">
    <div class="ad-slot"></div>
    <div class="main-content" id="content-container">
        <h1>Install Geode</h1>

        {#if recentGDUpdate?.geodeStatus === "fully-broken"}
            <NewGDUpdateAlert />
            <h2>What? Why?</h2>
            <p>
                <em>Every new update to GD breaks Geode.</em> This is inevitable and due to low-level technical issues.
                Luckily, we have developed tools over the years that make updating Geode a lot faster and simpler, but
                it still does require <em>at least a few days</em> of manual labor.
            </p>
            <p>
                <em>We ask you to be patient</em> while we work on updating Geode. We are just college students developing
                it on our free time as a hobby. We assure you we aren't being lazy; it's just really hard and time-consuming.
            </p>
            <p>
                For the time being, if Geode is crashing for you, uninstall it. We will be letting everyone know when
                it's updated to the latest GD version.
            </p>
            <p>
                If you want to install Geode for <em>{recentGDUpdate!.oldGDVersion}</em>, you can still find the old
                versions below.
            </p>
        {/if}

        <div class="installation">
            <Column>
                <section>
                    <Column>
                        <p><strong>Installation instructions</strong></p>
                        <span style="color: var(--background-300)">
                            <Column align="start">
                                <Row>
                                    <Icon icon="one" />
                                    <p>
                                        Download the <em>installer</em>
                                        for the platform you want.
                                    </p>
                                </Row>
                                <Row>
                                    <Icon icon="two" />
                                    <p>Run the installer.</p>
                                </Row>
                            </Column>
                        </span>
                        <p>
                            Geode is available for
                            <em>Windows, macOS, Android, iOS (experimental) and Linux (through Wine).</em>
                        </p>
                    </Column>
                </section>
                <section class:hidden={!data.error}>
                    <InfoBox type="error">
                        Could not determine the latest Geode release.

                        <br />
                        <br />

                        You can download Geode <Link
                            --link-color="var(--accent-300)"
                            href="https://github.com/geode-sdk/geode/releases/latest">
                            here
                        </Link>.
                        <br />
                        Android users should install <Link
                            --link-color="var(--accent-300)"
                            href="https://github.com/geode-sdk/android-launcher/releases/latest">
                            the Android launcher
                        </Link> instead.
                        <br />
                        iOS users should check out <Link
                            --link-color="var(--accent-300)"
                            href="https://github.com/geode-sdk/ios-launcher/blob/main/INSTALL.md">
                            the iOS installation guide
                        </Link>
                    </InfoBox>
                </section>
                <section class:hidden={data.error}>
                    <Column>
                        <div>
                            Latest version: <em>{latestVersion}</em>
                        </div>
                        {#if recentGDUpdate?.geodeStatus === "fully-broken"}
                            <p class="alternative-install">
                                This version of Geode <em>does not work</em> on the latest version of Geometry Dash. It
                                will only work on <em>{recentGDUpdate!.oldGDVersion}</em>.
                            </p>
                        {/if}
                        {#if curPlatform === "unknown"}
                            <p>
                                Couldn't auto detect your platform. You can download Geode for your chosen platform
                                below.
                            </p>
                        {/if}
                        {#if curPlatform === "linux"}
                            <div class="alternative-install">
                                You can install Geode using the command below:
                                <div class="linux-install-container">
                                    <CodeExample
                                        code={`curl -o- 'https://geode-sdk.org/install/linux.sh' | bash`}
                                        language={bash} />
                                    <Button icon={"clipboard"} onclick={copyLinuxScript} />
                                </div>
                            </div>
                            <p>
                                Or by using the Windows installer
                                <strong>(requires Wine)</strong>
                            </p>
                            <div>
                                <Button design="primary-filled" href={createVersionString("windows")}>
                                    <Icon icon="linux" />Download for Linux
                                </Button>
                            </div>
                            <p>
                                <Link bold href="faq#i-am-installing-geode-on-linux-what-do-i-have-to-do">
                                    <em>Click here for an FAQ about installing Geode on Linux.</em>
                                </Link>
                            </p>
                        {/if}
                        {#if curPlatform === "android"}
                            <div>
                                Latest Android Launcher version: <em>{latestLauncher}</em>
                            </div>
                        {/if}
                        {#if curPlatform === "ios"}
                            <p>
                                Installing Geode on iOS is a bit more complicated than other platforms, and requires the
                                use of a
                                <em>computer.</em>
                            </p>
                            <div>
                                Latest iOS launcher version: <em>{latestIOSLauncher}</em>
                            </div>
                        {/if}
                        {#if !showAllPlatforms}
                            {#if curPlatform === "windows"}
                                <Button design="primary-filled" href={createVersionString("windows")}>
                                    <Icon icon="windows" />Download for Windows
                                </Button>
                            {/if}
                            {#if curPlatform === "mac"}
                                <InfoBox type="warning">
                                    The <em>Geode macOS installer</em>
                                    is only supported on the <Link
                                        href="https://store.steampowered.com/app/322170/Geometry_Dash/"
                                        bold
                                        newTab>
                                        Steam
                                    </Link> release of Geometry Dash.
                                </InfoBox>

                                <Button design="primary-filled" href={createVersionString("mac")}>
                                    <Icon icon="mac" />Download for macOS
                                </Button>
                            {/if}
                            {#if curPlatform === "android"}
                                <Button design="primary-filled" href={createVersionString("android")}>
                                    <Icon icon="android" />Download for Android
                                </Button>
                            {/if}
                            {#if curPlatform === "ios"}
                                <Button
                                    design="primary-filled"
                                    href="https://github.com/geode-sdk/ios-launcher/blob/main/INSTALL.md">
                                    <Icon icon="ios" />Download for iOS (experimental)
                                </Button>
                            {/if}
                        {/if}
                        <Rollover title="Show All Platforms" bind:open={showAllPlatforms}>
                            <Column align="stretch">
                                <Button design="primary-filled" href={createVersionString("windows")}>
                                    <Icon icon="windows" />Download for Windows
                                </Button>
                                <Button design="primary-filled" href={createVersionString("mac")}>
                                    <Icon icon="mac" />Download for macOS (Steam)
                                </Button>
                                <Button design="primary-filled" href={createVersionString("android")}>
                                    <Icon icon="android" />Download for Android
                                </Button>
                                <Button
                                    design="primary-filled"
                                    href="https://github.com/geode-sdk/ios-launcher/blob/main/INSTALL.md">
                                    <Icon icon="ios" />Download for iOS (experimental)
                                </Button>
                            </Column>
                        </Rollover>
                    </Column>
                </section>
            </Column>
        </div>

        <Ad placementName="vertical_sticky" />
        <Ad placementName="mobile_mpu" />

        <Gap size="large" />

        <h2>How to install mods?</h2>

        <FlyIntoView>
            <div class="img-with-width">
                <Image name="main-menu" alt="The main menu, showing the Geode button" style="shadow" />
            </div>
            <Column align="start">
                <p>
                    Once you have <em>installed Geode</em>
                    , you should see a new button in the bottom row of the main menu.
                    <br />
                    <br />
                    Clicking this button brings you to the Geode Menu.
                </p>
                <Row wrap="wrap">
                    <Button design="hollow" href="/faq#i-cant-see-the-geode-button">
                        <Icon icon="help" /> I can't see the Geode button!
                    </Button>
                </Row>
            </Column>
        </FlyIntoView>

        <FlyIntoView>
            <div class="img-with-width">
                <Image name="main-page" alt="The Geode menu" style="shadow" />
            </div>
            <Column align="start">
                <p>
                    The first page you see is the <em>list of mods you currently have installed</em>
                    . Use the toggles to quickly
                    <em>enable/disable</em>
                    any mods, or click
                    <em>View</em>
                    for further options like editing mod settings and uninstalling.
                </p>
                <Row wrap="wrap">
                    <Button design="hollow" href="/faq#how-do-i-change-mod-settings">
                        <Icon icon="help" /> How do I change mod settings?
                    </Button>
                    <Button design="hollow" href="/faq#how-do-i-update-mods">
                        <Icon icon="help" /> How do I update mods?
                    </Button>
                    <Button design="hollow" href="/faq#how-do-i-uninstall-mods">
                        <Icon icon="help" /> How do I uninstall mods?
                    </Button>
                </Row>
            </Column>
        </FlyIntoView>

        <FlyIntoView>
            <div class="img-with-width">
                <Image name="download-page" alt="The download tab of the Geode menu" style="shadow" />
            </div>
            <Column align="start">
                <p>
                    The other pages - <em>Recommended</em>
                    ,
                    <em>Download</em>
                    , and
                    <em>Trending</em>
                    are dedicated to finding new mods.
                    <br />
                    <br />
                    You can use the
                    <em>search button</em>
                    on the left to search for specific mods by name or by
                    <em>tags</em>
                    .
                </p>
                <Row wrap="wrap">
                    <Button design="hollow" href="/faq#why-cant-i-find-certain-mods">
                        <Icon icon="help" /> Why can't I find a certain Mod?
                    </Button>
                </Row>
            </Column>
        </FlyIntoView>

        <Gap size="normal" />
    </div>
    <div class="ad-slot"></div>
</div>

<style lang="css">
    .img-with-width {
        max-width: 35vw;
        flex-shrink: 0;
    }
    @media screen and (max-width: 1279px) {
        .img-with-width {
            max-width: 65vw;
        }
    }
    section {
        background-color: var(--background-950);
        padding: 1rem;
        border-radius: 0.5rem;
    }
    h1 {
        margin: 0;
        font-family: var(--font-heading);
        font-weight: 600;
        color: var(--text-50);
        font-size: min(var(--font-size-title), 15vw);
    }
    h2 {
        margin: 0;
        font-family: var(--font-heading);
        font-weight: 600;
        color: var(--text-50);
        font-size: var(--font-size-heading);
    }
    em {
        font-weight: unset;
    }

    .installation {
        padding: 1rem;
    }

    .alternative-install {
        text-align: center;
    }

    .linux-install-container {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .page-container {
        display: flex;
        justify-content: center;
        align-items: flex-start;
        width: 100%;
        margin: 0 auto;
        gap: 2rem;
    }

    .main-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: var(--gap-large);
    }

    .ad-slot {
        width: 160px;
        flex-shrink: 0;
    }

    @media screen and (max-width: 1024px) {
        .ad-slot {
            display: none;
        }
    }
</style>
