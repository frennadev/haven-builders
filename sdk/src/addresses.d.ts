import type { Address } from "viem";
export interface HavenAddresses {
    poolManager: Address;
    v4Quoter: Address;
    curveFactory: Address;
    curveRouter: Address;
    curveFees: Address;
    curveHook: Address;
    quote2Factory: Address;
    quote2Router: Address;
    quote2Fees: Address;
    quote2Hook: Address;
    /** The quote2 opening batch: settles a new stock-quoted coin's opening window so trading can open. */
    quote2Batch: Address;
    factory: Address;
    router: Address;
    creatorFees: Address;
    hook: Address;
    quoteFactory: Address;
    quoteRouter: Address;
    quoteFees: Address;
    quoteHook: Address;
    stockZap: Address;
    /** HavenIntegratorRouter. Undefined until it is deployed and recorded in the deployment file. */
    integratorRouter?: Address;
}
export declare const MAINNET_ADDRESSES: HavenAddresses;
export declare const CURVE_FIRST_ID = 3000000n;
export declare const QUOTE2_FIRST_ID = 2000000n;
export declare const QUOTE_FIRST_ID = 1000000n;
export interface StockToken {
    symbol: string;
    name: string;
    /** The trade.xyz market the vault prices it from. */
    underlying: string;
    token: Address;
    vault: Address;
    decimals: 18;
    logo: string;
    metadataURI: string;
}
/** Haven stock tokens. */
export declare const STOCK_TOKENS: readonly StockToken[];
