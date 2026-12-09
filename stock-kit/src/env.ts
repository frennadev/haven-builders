import { createPublicClient, createWalletClient, http, type Address, type PublicClient } from "viem";
import { mnemonicToAccount } from "viem/accounts";
import { HavenClient, elysium, HAVEN_API, ELYSIUM_RPC, type Integrator } from "@havenhl/sdk";

/** The well-known anvil dev mnemonic. These accounts only hold value on a local fork. */
const ANVIL_MNEMONIC = "test test test test test test test test test test test junk";
export const anvilAccount = (index: number) => mnemonicToAccount(ANVIL_MNEMONIC, { addressIndex: index });

export const SANDBOX_RPC = "http://127.0.0.1:8545";

export interface KitEnv {
  rpcUrl: string;
  apiUrl: string;
  /** The wallet the examples sign with: anvil account #1. It only has value on a local fork. */
  account: ReturnType<typeof anvilAccount>;
  /** Where your integrator fee is paid (anvil account #2 here; use your own address in your app). */
  integrator: Integrator;
  isLocal: boolean;
}

export function isLocalRpc(url: string): boolean {
  try {
    const h = new URL(url).hostname;
    return h === "127.0.0.1" || h === "localhost" || h === "::1" || h === "[::1]";
  } catch {
    return false;
  }
}

export function loadEnv(): KitEnv {
  const rpcUrl = process.env.RPC_URL ?? SANDBOX_RPC;
  const feeBps = Number(process.env.FEE_BPS ?? 50);
  return {
    rpcUrl,
    apiUrl: process.env.API_URL ?? HAVEN_API,
    account: anvilAccount(1),
    integrator: { address: (process.env.INTEGRATOR as Address | undefined) ?? anvilAccount(2).address, feeBps },
    isLocal: isLocalRpc(rpcUrl),
  };
}

export function makeClients(env: KitEnv) {
  const chain = { ...elysium, rpcUrls: { default: { http: [env.rpcUrl] } } };
  // A User-Agent is required by the public Elysium RPC, and is harmless on a local fork.
  const transport = http(env.rpcUrl, { fetchOptions: { headers: { "User-Agent": "haven-stock-kit/0.1" } } });
  const publicClient = createPublicClient({ chain, transport }) as PublicClient;
  const walletClient = createWalletClient({ account: env.account, chain, transport });
  const haven = new HavenClient({ publicClient, walletClient, integrator: env.integrator, apiUrl: env.apiUrl });
  return { chain, publicClient, walletClient, haven };
}

/** Examples that send transactions only run against a local fork. They never send to the real chain. */
export function requireSandbox(env: KitEnv): void {
  if (!env.isLocal) {
    throw new Error(
      `This example sends transactions, so it only runs against a local fork (RPC_URL=${env.rpcUrl}). ` +
        "Run `npm run sandbox` (it starts one), or start `anvil --fork-url ... --hardfork cancun` yourself.",
    );
  }
}

export { ELYSIUM_RPC };
