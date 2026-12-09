import { useEffect, useMemo, useRef, useState } from "react";
import { parseUnits, zeroAddress, type Address } from "viem";
import { STOCK_TOKENS, erc20Abi, type BuyQuote, type SellQuote } from "@havenhl/sdk";
import { HavenWidgetProvider, withProvider, useWidget } from "./context.js";
import { clampSlippageBps, parseCoinId, DEFAULT_SLIPPAGE_BPS, type WidgetOptions } from "./options.js";
import { feeLines, formatAmount } from "./feeDisplay.js";
import { CSS } from "./styles.js";
import { errorMessage } from "./wallet.js";

export interface HavenTradePanelProps extends WidgetOptions {
  /** The coin to trade (required). */
  coinId: string | number | bigint;
  defaultSide?: "buy" | "sell";
}

type Phase = "idle" | "wallet" | "pending" | "confirmed" | "failed";
const PRESETS = [50, 100, 300];

function Inner(props: HavenTradePanelProps) {
  const w = useWidget()!;
  const coinId = parseCoinId(props.coinId);
  const [side, setSide] = useState<"buy" | "sell">(props.defaultSide ?? "buy");
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState(clampSlippageBps(props.slippageBps ?? w.options.slippageBps, DEFAULT_SLIPPAGE_BPS));
  const [info, setInfo] = useState<{ quoteToken: Address; quoteSymbol: string; coinSymbol: string; tradeFeePips: number | null; stage?: string } | null>(null);
  const [loadError, setLoadError] = useState("");
  const [quote, setQuote] = useState<BuyQuote | SellQuote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [balances, setBalances] = useState<{ quote: bigint; coin: bigint } | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [hash, setHash] = useState<string>();
  const [txError, setTxError] = useState("");
  const seq = useRef(0);

  // Pool, symbols and the coin's trade fee.
  useEffect(() => {
    if (coinId === undefined) return;
    let live = true;
    (async () => {
      try {
        const key = await w.client.getPoolKey(coinId);
        const native = key.currency0 === zeroAddress;
        const stock = STOCK_TOKENS.find((s) => s.token.toLowerCase() === key.currency0.toLowerCase());
        let quoteSymbol = native ? "HYPE" : stock?.symbol;
        if (!quoteSymbol) {
          quoteSymbol = String(await w.publicClient.readContract({ address: key.currency0, abi: erc20Abi, functionName: "symbol" }).catch(() => "TOKEN"));
        }
        const coin = (await w.client.getCoin(coinId).catch(() => ({}))) as { symbol?: string; tradeFeePips?: number; stage?: string };
        if (live) setInfo({ quoteToken: key.currency0, quoteSymbol, coinSymbol: coin.symbol ?? "COIN", tradeFeePips: typeof coin.tradeFeePips === "number" ? coin.tradeFeePips : null, stage: coin.stage });
      } catch {
        if (live) setLoadError("This coin could not be loaded.");
      }
    })();
    return () => { live = false; };
  }, [w.client, coinId]);

  // Balances.
  useEffect(() => {
    if (!info || !w.account || coinId === undefined) { setBalances(null); return; }
    let live = true;
    (async () => {
      const key = await w.client.getPoolKey(coinId);
      const bal = (token: Address) => w.publicClient.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [w.account!] }) as Promise<bigint>;
      const q = info.quoteToken === zeroAddress ? await w.publicClient.getBalance({ address: w.account! }) : await bal(info.quoteToken);
      const c = await bal(key.currency1);
      if (live) setBalances({ quote: q, coin: c });
    })().catch(() => {});
    return () => { live = false; };
  }, [info, w.account, w.client, coinId, phase]);

  const parsed = useMemo(() => {
    try {
      const v = parseUnits(amount.trim(), 18);
      return v > 0n ? v : undefined;
    } catch {
      return undefined;
    }
  }, [amount]);

  // Live quote (debounced; the latest request wins).
  useEffect(() => {
    setQuote(null);
    setQuoteError("");
    if (coinId === undefined || parsed === undefined || !info) return;
    const id = ++seq.current;
    const t = setTimeout(async () => {
      try {
        const q = side === "buy"
          ? await w.client.quoteBuy({ coinId, amountIn: parsed, slippageBps: slippage })
          : await w.client.quoteSell({ coinId, coinsIn: parsed, slippageBps: slippage });
        if (id === seq.current) setQuote(q);
      } catch {
        if (id === seq.current) setQuoteError("No quote available for this amount.");
      }
    }, 350);
    return () => clearTimeout(t);
  }, [w.client, coinId, side, parsed, slippage, info]);

  if (coinId === undefined) return <p className="hw-error">A valid coinId is required.</p>;
  if (loadError) return <p className="hw-error">{loadError}</p>;

  const q = info?.quoteSymbol ?? "";
  const lines = quote && info
    ? side === "buy"
      ? (() => { const b = quote as BuyQuote; return feeLines({ side, amountToPool: b.amountToPool, integratorFee: b.integratorFee, expectedOut: b.coinsOut, minOut: b.minCoinsOut, tradeFeePips: info.tradeFeePips, quoteSymbol: q, coinSymbol: info.coinSymbol }); })()
      : (() => { const s = quote as SellQuote; return feeLines({ side, amountToPool: s.coinsIn, amountFromPool: s.amountFromPool, integratorFee: s.integratorFee, expectedOut: s.amountOut, minOut: s.minAmountOut, tradeFeePips: info.tradeFeePips, quoteSymbol: q, coinSymbol: info.coinSymbol }); })()
    : null;

  const available = balances ? (side === "buy" ? balances.quote : balances.coin) : undefined;
  const busy = phase === "wallet" || phase === "pending";
  const canSubmit = parsed !== undefined && quote !== null && !busy && info?.stage !== "OpeningBatch";

  async function submit() {
    if (coinId === undefined || parsed === undefined) return;
    setTxError("");
    setHash(undefined);
    setPhase("wallet");
    try {
      const sender = await w.prepareWallet();
      const res = side === "buy"
        ? await sender.buy({ coinId, amountIn: parsed, slippageBps: slippage })
        : await sender.sell({ coinId, coinsIn: parsed, slippageBps: slippage });
      setHash(res.hash);
      setPhase("pending");
      w.options.onTx?.(res.hash);
      const rc = await w.publicClient.waitForTransactionReceipt({ hash: res.hash });
      setPhase(rc.status === "success" ? "confirmed" : "failed");
      if (rc.status !== "success") setTxError("The transaction failed on chain.");
    } catch (e) {
      setPhase("failed");
      setTxError(errorMessage(e));
    }
  }

  const label = !w.account ? "Connect wallet" : side === "buy" ? "Buy" : "Sell";
  return (
    <div>
      <div className="hw-tabs" role="tablist">
        {(["buy", "sell"] as const).map((s) => (
          <button key={s} role="tab" aria-selected={side === s} className="hw-tab" onClick={() => { setSide(s); setAmount(""); setPhase("idle"); }}>
            {s === "buy" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>
      <label className="hw-field">
        <span className="hw-label">{side === "buy" ? `Pay (${q})` : `Sell (${info?.coinSymbol ?? ""})`}{available !== undefined && ` · balance ${formatAmount(available)}`}</span>
        <input className="hw-input" inputMode="decimal" placeholder="0.0" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} aria-label="Amount" />
      </label>
      <div className="hw-field">
        <span className="hw-label">Slippage</span>
        <div className="hw-row">
          {PRESETS.map((p) => (
            <button key={p} className="hw-chip" aria-pressed={slippage === p} onClick={() => setSlippage(p)}>{p / 100}%</button>
          ))}
          <input className="hw-input" inputMode="decimal" aria-label="Slippage percent" value={String(slippage / 100)} onChange={(e) => setSlippage(clampSlippageBps(Math.round(Number(e.target.value) * 100), slippage))} />
        </div>
      </div>
      {lines && (
        <div className="hw-lines" aria-live="polite">
          <div className="hw-line"><span>Expected</span><span>{lines.expected}</span></div>
          <div className="hw-line"><span>Haven fee</span><span>{lines.haven}</span></div>
          <div className="hw-line"><span>Integrator fee</span><span>{lines.integrator}</span></div>
          <div className="hw-line"><span>Min received</span><span>{lines.minReceived}</span></div>
        </div>
      )}
      {quoteError && <p className="hw-error">{quoteError}</p>}
      {info?.stage === "OpeningBatch" && <p className="hw-muted">Trading opens after the opening window.</p>}
      <button className="hw-btn" disabled={w.account ? !canSubmit : busy} onClick={w.account ? submit : () => { w.connect().catch((e) => setTxError(errorMessage(e))); }}>
        {busy ? (phase === "wallet" ? "Confirm in wallet…" : "Pending…") : label}
      </button>
      {(phase !== "idle" || txError) && (
        <div className="hw-status" role="status">
          {phase === "wallet" && "Waiting for wallet confirmation."}
          {phase === "pending" && "Transaction pending."}
          {phase === "confirmed" && "Confirmed."}
          {phase === "failed" && <span className="hw-error">{txError || "Failed."}</span>}
          {hash && <> <a href={`${w.explorerUrl}/tx/${hash}`} target="_blank" rel="noreferrer noopener">{hash.slice(0, 10)}…{hash.slice(-6)}</a></>}
        </div>
      )}
    </div>
  );
}

const Wrapped = withProvider<HavenTradePanelProps>(Inner);

/** Buy/sell panel for one coin. Works standalone or inside <HavenWidgetProvider>. */
export function HavenTradePanel(props: HavenTradePanelProps) {
  return (
    <>
      <style>{CSS}</style>
      <Wrapped {...props} />
    </>
  );
}
export { HavenWidgetProvider };
