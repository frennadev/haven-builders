import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Address, Chain, PublicClient, WalletClient } from "viem";
import { HavenClient, type Integrator } from "@havenhl/sdk";
import { cleanAddress, resolveIntegrator, type WidgetOptions } from "./options.js";
import { DEFAULT_THEME, themeVars, safeLogoUrl, type Theme } from "./theme.js";
import {
  CHAIN_ID, DEFAULT_EXPLORER, ELYSIUM_RPC, HAVEN_API, browserPublicClient, ensureElysium, injectedProvider, walletFromProvider, widgetChain,
  type Eip1193Provider,
} from "./wallet.js";

export interface WidgetContextValue {
  client: HavenClient;
  publicClient: PublicClient;
  integrator?: Integrator;
  account?: Address;
  chainId?: number;
  hasWallet: boolean;
  apiUrl: string;
  explorerUrl: string;
  theme: Theme;
  options: WidgetOptions;
  connect(): Promise<Address>;
  /** Connects if needed, switches to (or adds) Elysium, and returns a client that can send transactions. */
  prepareWallet(): Promise<HavenClient>;
}

const Ctx = createContext<WidgetContextValue | null>(null);
export const useWidget = (): WidgetContextValue | null => useContext(Ctx);

export interface HavenWidgetProviderProps extends WidgetOptions {
  children?: ReactNode;
}

export function HavenWidgetProvider({ children, ...options }: HavenWidgetProviderProps) {
  const apiUrl = (options.apiUrl ?? HAVEN_API).replace(/\/$/, "");
  const rpcUrl = options.rpcUrl ?? ELYSIUM_RPC;
  const explorerUrl = (options.explorerUrl ?? DEFAULT_EXPLORER).replace(/\/$/, "");
  const chain: Chain = useMemo(() => widgetChain(rpcUrl, explorerUrl), [rpcUrl, explorerUrl]);
  const provider = (options.provider as Eip1193Provider | undefined) ?? injectedProvider();
  const hostWallet = options.walletClient as WalletClient | undefined;

  const [wallet, setWallet] = useState<WalletClient | undefined>(hostWallet);
  const [chainId, setChainId] = useState<number | undefined>();
  useEffect(() => setWallet(hostWallet), [hostWallet]);

  const publicClient = useMemo(() => browserPublicClient(rpcUrl, chain), [rpcUrl, chain]);
  const integrator = useMemo(() => resolveIntegrator(options.integrator, options.feeBps), [options.integrator, options.feeBps]);

  const client = useMemo(
    () => new HavenClient({ publicClient, walletClient: wallet, integrator, apiUrl }),
    [publicClient, wallet, integrator?.address, integrator?.feeBps, apiUrl],
  );

  const providerRef = useRef(provider);
  providerRef.current = provider;
  useEffect(() => {
    const p = providerRef.current;
    if (!p?.on) return;
    const onAccounts = (accts: string[]) => {
      const a = cleanAddress(accts?.[0]);
      setWallet(a ? walletFromProvider(p, a, chain) : undefined);
    };
    const onChain = (id: string | number) => setChainId(typeof id === "string" ? parseInt(id, 16) : Number(id));
    p.on("accountsChanged", onAccounts);
    p.on("chainChanged", onChain);
    return () => {
      p.removeListener?.("accountsChanged", onAccounts);
      p.removeListener?.("chainChanged", onChain);
    };
  }, [provider, chain]);

  const makeClient = useCallback(
    (w?: WalletClient) => new HavenClient({ publicClient, walletClient: w, integrator, apiUrl }),
    [publicClient, integrator?.address, integrator?.feeBps, apiUrl],
  );

  const connectWallet = useCallback(async (): Promise<WalletClient> => {
    if (wallet?.account) return wallet;
    const p = providerRef.current;
    if (!p) throw new Error("No wallet found. Install or open a browser wallet.");
    const accts = (await p.request({ method: "eth_requestAccounts" })) as string[];
    const a = cleanAddress(accts?.[0]);
    if (!a) throw new Error("No account selected");
    const w = walletFromProvider(p, a, chain);
    setWallet(w);
    setChainId(await w.getChainId());
    return w;
  }, [wallet, chain]);

  const connect = useCallback(async (): Promise<Address> => (await connectWallet()).account!.address, [connectWallet]);

  const prepareWallet = useCallback(async (): Promise<HavenClient> => {
    const w = await connectWallet();
    await ensureElysium(w, chain);
    setChainId(CHAIN_ID);
    return makeClient(w);
  }, [connectWallet, chain, makeClient]);

  const value: WidgetContextValue = {
    client, publicClient, integrator, account: wallet?.account?.address, chainId, hasWallet: Boolean(wallet || provider),
    apiUrl, explorerUrl, theme: options.theme ?? {}, options, connect, prepareWallet,
  };
  return (
    <Ctx.Provider value={value}>
      <Frame theme={options.theme}>{children}</Frame>
    </Ctx.Provider>
  );
}

/** The themed wrapper: CSS variables, optional logo, no other branding. */
export function Frame({ theme = {}, children }: { theme?: Theme; children?: ReactNode }) {
  const logoUrl = typeof theme.logo === "string" ? safeLogoUrl(theme.logo) : undefined;
  const logoNode = typeof theme.logo === "string" ? null : theme.logo;
  return (
    <div className="hw-root" style={themeVars(theme)}>
      {(logoUrl || logoNode) && (
        <div className="hw-logo">
          {logoUrl ? <img src={logoUrl} alt={theme.logoAlt ?? ""} /> : logoNode}
        </div>
      )}
      {children}
    </div>
  );
}

/** Wraps a component in a provider of its own when it is used outside one. */
export function withProvider<P extends WidgetOptions>(Inner: (p: P) => ReactNode) {
  return function Wrapped(props: P) {
    const ctx = useWidget();
    if (ctx) return <Inner {...props} />;
    return (
      <HavenWidgetProvider {...props}>
        <Inner {...props} />
      </HavenWidgetProvider>
    );
  };
}

export { DEFAULT_THEME };
