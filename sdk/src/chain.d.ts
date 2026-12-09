import { type Chain, type PublicClient, type Transport } from "viem";
export declare const ELYSIUM_RPC = "https://rpc.elysium.kinetiq.xyz";
export declare const HAVEN_API = "https://haven-api-hwim.onrender.com";
export declare const SDK_USER_AGENT = "havenhl-sdk/0.1.0";
export declare const elysium: Chain;
/** HTTP transport with a User-Agent header (the public Elysium RPC refuses requests without one). */
export declare function elysiumTransport(url?: string, userAgent?: string): Transport;
export declare function elysiumPublicClient(url?: string, userAgent?: string): PublicClient;
