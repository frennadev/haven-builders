import { createPublicClient, createWalletClient, custom, http, type Address, type Chain, type PublicClient, type WalletClient } from "viem";
import { elysium, ELYSIUM_RPC, HAVEN_API } from "@havenhl/sdk";

export const CHAIN_ID = 99901;
export const DEFAULT_EXPLORER = "https://elysium.kinetiq.xyz";
export { ELYSIUM_RPC, HAVEN_API };

export interface Eip1193Provider {
  request(args: { method: string; params?: unknown[] | object }): Promise<unknown>;
  on?(event: string, fn: (...a: any[]) => void): void;
  removeListener?(event: string, fn: (...a: any[]) => void): void;
}

export function widgetChain(rpcUrl: string = ELYSIUM_RPC, explorer: string = DEFAULT_EXPLORER): Chain {
  return {
    ...elysium,
    rpcUrls: { default: { http: [rpcUrl] } },
    blockExplorers: { default: { name: "Explorer", url: explorer } },
  };
}

/** Browser reads: no User-Agent header (browsers refuse it and the RPC's CORS rules don't allow it). */
export function browserPublicClient(rpcUrl: string = ELYSIUM_RPC, chain: Chain = widgetChain(rpcUrl)): PublicClient {
  return createPublicClient({ chain, transport: http(rpcUrl) }) as PublicClient;
}

export function injectedProvider(): Eip1193Provider | undefined {
  const w = (globalThis as { ethereum?: Eip1193Provider }).ethereum;
  return w && typeof w.request === "function" ? w : undefined;
}

export function walletFromProvider(provider: Eip1193Provider, account: Address, chain: Chain): WalletClient {
  return createWalletClient({ account, chain, transport: custom(provider) });
}

const isMissingChain = (e: unknown) => {
  const x = e as { code?: number; cause?: { code?: number }; message?: string };
  return x?.code === 4902 || x?.cause?.code === 4902 || /unrecognized chain|not been added|chain.*not.*added|4902/i.test(x?.message ?? "");
};

/** Switch the wallet to Elysium, adding the chain first if the wallet does not know it. */
export async function ensureElysium(wallet: WalletClient, chain: Chain): Promise<void> {
  if ((await wallet.getChainId()) === CHAIN_ID) return;
  try {
    await wallet.switchChain({ id: CHAIN_ID });
  } catch (e) {
    if (!isMissingChain(e)) throw e;
    await wallet.addChain({ chain });
    if ((await wallet.getChainId()) !== CHAIN_ID) await wallet.switchChain({ id: CHAIN_ID });
  }
}

/** A short message for a wallet or RPC error. */
export function errorMessage(e: unknown): string {
  const x = e as { shortMessage?: string; message?: string; code?: number };
  if (x?.code === 4001 || /user rejected|denied/i.test(x?.shortMessage ?? x?.message ?? "")) return "Request rejected in the wallet";
  return (x?.shortMessage ?? x?.message ?? "Something went wrong").split("\n")[0].slice(0, 200);
}
