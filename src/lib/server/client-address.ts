import { BlockList, isIP } from "node:net";
import { TRUSTED_PROXIES } from "$app/env/private";

const trusted = new BlockList();
trusted.addSubnet("127.0.0.0", 8, "ipv4");
trusted.addAddress("::1", "ipv6");

for (const entry of TRUSTED_PROXIES) {
    const [address, prefix] = entry.split("/");
    const version = isIP(address);
    if (version === 0) {
        throw new Error(`Invalid IP or CIDR in TRUSTED_PROXIES: ${JSON.stringify(entry)}`);
    }
    const type = version === 4 ? "ipv4" : "ipv6";

    if (prefix === undefined) {
        trusted.addAddress(address, type);
        continue;
    }

    const bits = Number(prefix);
    if (!Number.isInteger(bits) || bits < 0 || bits > (version === 4 ? 32 : 128)) {
        throw new Error(`Invalid IP or CIDR in TRUSTED_PROXIES: ${JSON.stringify(entry)}`);
    }
    trusted.addSubnet(address, bits, type);
}

function canonicalizeAddr(raw: string): string | null {
    let address = raw.trim();

    if (address.startsWith("[")) {
        address = address.slice(1, address.indexOf("]"));
    } else if (address.includes(".") && address.split(":").length === 2) {
        address = address.split(":")[0];
    }

    return isIP(address) === 0 ? null : address;
}

function isTrusted(address: string): boolean {
    return trusted.check(address, isIP(address) === 4 ? "ipv4" : "ipv6");
}

/**
 * Resolves the visitor's address from the connecting peer and X-Forwarded-For.
 *
 * The header is only believed when the peer is a trusted proxy; then the rightmost
 * untrusted entry wins, since everything to its right was appended by our proxies.
 * Anything unparseable falls back to the peer.
 */
export function resolveClientAddress(peer: string, forwardedFor: string | null): string {
    const peerAddress = canonicalizeAddr(peer) ?? peer;

    if (!isTrusted(peerAddress) || !forwardedFor) {
        return peerAddress;
    }

    const addresses = forwardedFor.split(",").map(canonicalizeAddr);
    if (addresses.some((address) => address === null)) {
        return peerAddress;
    }

    const valid = addresses as string[];
    return valid.findLast((address) => !isTrusted(address)) ?? valid[0] ?? peerAddress;
}
