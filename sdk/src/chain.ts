import { createPublicClient, defineChain, http, type Chain, type PublicClient, type Transport } from "viem";

export const ELYSIUM_RPC = "https://rpc.elysium.kinetiq.xyz";
export const HAVEN_API = "https://haven-api-hwim.onrender.com";
export const SDK_USER_AGENT = "havenhl-sdk/0.1.0";

export const elysium: Chain = defineChain({
  id: 99901,
  name: "Elysium",
  nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: { default: { http: [ELYSIUM_RPC] } },
  contracts: { multicall3: { address: "0xcA11bde05977b3631167028862bE2a173976CA11" } },
});

/** HTTP transport with a User-Agent header (the public Elysium RPC refuses requests without one). */
export function elysiumTransport(url: string = ELYSIUM_RPC, userAgent: string = SDK_USER_AGENT): Transport {
  return http(url, { fetchOptions: { headers: { "User-Agent": userAgent } } });
}

export function elysiumPublicClient(url?: string, userAgent?: string): PublicClient {
  return createPublicClient({ chain: elysium, transport: elysiumTransport(url, userAgent) }) as PublicClient;
}
