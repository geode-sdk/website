export type Platform = "windows" | "mac" | "android" | "ios" | "linux";

export function detectPlatform(userAgent: string): Platform {
    if (userAgent.includes("Windows")) {
        return "windows";
    } else if (userAgent.includes("Macintosh")) {
        return "mac";
    } else if (userAgent.includes("Android")) {
        return "android";
    } else if (userAgent.includes("Linux")) {
        return "linux";
    } else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) {
        return "ios";
    }

    return "windows";
}
