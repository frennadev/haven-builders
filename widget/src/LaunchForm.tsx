import { useEffect, useMemo, useState } from "react";
import type { Address } from "viem";
import { STOCK_TOKENS } from "@havenhl/sdk";
import { withProvider, useWidget } from "./context.js";
import { clampTradeFeePips, type WidgetOptions } from "./options.js";
import { openTickForMarketCap } from "./feeDisplay.js";
import { safeLogoUrl } from "./theme.js";
import { CSS } from "./styles.js";
import { errorMessage } from "./wallet.js";

export interface HavenLaunchFormProps extends WidgetOptions {}

type Phase = "idle" | "wallet" | "pending" | "created" | "failed";
const SYMBOL = /^[A-Za-z0-9]{1,32}$/;
const MAX_IMAGE = 1_500_000;
const httpsOrEmpty = (v: string) => (v.trim() === "" || /^https:\/\/\S+$/.test(v.trim()) ? v.trim() : null);

/** Where an uploaded image or pinned metadata lands: the Haven API by default, or the host's own functions. */
async function postJson(url: string, body: unknown): Promise<string> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = (await r.json().catch(() => ({}))) as { uri?: string; error?: string };
  if (!r.ok || !j.uri) throw new Error(j.error ?? `upload failed (${r.status})`);
  return j.uri;
}

function Inner(props: HavenLaunchFormProps) {
  const w = useWidget()!;
  const quotes = useMemo(() => {
    const allowed = props.quotes ?? w.options.quotes;
    const all = ["HYPE", ...STOCK_TOKENS.map((s) => s.symbol)];
    const list = allowed?.length ? all.filter((s) => allowed.some((a) => a.toLowerCase() === s.toLowerCase())) : all;
    return list.length ? list : ["HYPE"];
  }, [props.quotes, w.options.quotes]);
  const initialQuote = quotes.find((s) => s.toLowerCase() === (props.quote ?? w.options.quote ?? "HYPE").toLowerCase()) ?? quotes[0];

  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>();
  const [website, setWebsite] = useState("");
  const [twitter, setTwitter] = useState("");
  const [telegram, setTelegram] = useState("");
  const [quote, setQuote] = useState(initialQuote);
  const [mcap, setMcap] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [hash, setHash] = useState<string>();
  const [created, setCreated] = useState<{ coinId: bigint; token: Address; viaRouter: boolean } | null>(null);
  const [pending, setPending] = useState<Address | undefined>();
  const [accepted, setAccepted] = useState(false);
  const [accepting, setAccepting] = useState(false);

  const stock = quote === "HYPE" ? undefined : STOCK_TOKENS.find((s) => s.symbol === quote);
  const tradeFeePips = clampTradeFeePips(props.tradeFeePips ?? w.options.tradeFeePips);

  useEffect(() => {
    if (!file) { setFilePreview(undefined); return; }
    const u = URL.createObjectURL(file);
    setFilePreview(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const tick = stock ? openTickForMarketCap(Number(mcap)) : null;
  const problems: string[] = [];
  if (!name.trim() || name.trim().length > 64) problems.push("Name (1 to 64 characters)");
  if (!SYMBOL.test(symbol)) problems.push("Symbol (letters and numbers, up to 32)");
  if (stock && tick === null) problems.push(`Opening market cap in ${stock.symbol}`);
  if (httpsOrEmpty(website) === null || httpsOrEmpty(twitter) === null || httpsOrEmpty(telegram) === null) problems.push("Links must start with https://");
  if (!file && imageUrl.trim() && !/^(https|ipfs):\/\/\S+$/.test(imageUrl.trim())) problems.push("Image link must start with https:// or ipfs://");
  if (file && file.size > MAX_IMAGE) problems.push("Image must be under 1.5 MB");
  const busy = phase === "wallet" || phase === "pending";
  const viaRouter = Boolean(w.integrator);
  const previewImage = filePreview ?? safeLogoUrl(imageUrl.trim()) ?? undefined;

  // The pending/accepted state of the creator handover, read from the chain.
  async function refreshPending(coinId = created?.coinId) {
    if (coinId === undefined) return;
    try {
      const p = await w.client.pendingCreator(coinId);
      setPending(p);
    } catch { /* keep the last known state */ }
  }
  useEffect(() => {
    if (!created?.viaRouter) return;
    refreshPending();
    const t = setInterval(refreshPending, 6000);
    return () => clearInterval(t);
  }, [created?.coinId, created?.viaRouter, w.client]);

  async function submit() {
    setError("");
    if (!w.account) { w.connect().catch((e) => setError(errorMessage(e))); return; }
    if (problems.length) { setError(`Check: ${problems.join(", ")}`); return; }
    setPhase("wallet");
    try {
      const sender = await w.prepareWallet();
      // Image, then metadata. A failed upload does not stop the launch (the coin keeps its fields on chain).
      let image = imageUrl.trim();
      if (file) {
        const up = w.options.uploadImage ?? (async (f: File) => {
          const fd = new FormData();
          fd.append("file", f);
          const r = await fetch(`${w.apiUrl}/uploads/image`, { method: "POST", body: fd });
          const j = (await r.json().catch(() => ({}))) as { uri?: string; error?: string };
          if (!r.ok || !j.uri) throw new Error(j.error ?? `upload failed (${r.status})`);
          return j.uri;
        });
        image = await up(file);
      }
      const meta = { name: name.trim(), symbol, description: description.trim(), image, website: website.trim(), twitter: twitter.trim(), telegram: telegram.trim() };
      let metadataURI = "";
      try {
        metadataURI = await (w.options.pinMetadata ?? ((m) => postJson(`${w.apiUrl}/uploads/metadata`, m)))(meta);
      } catch { metadataURI = ""; }
      const res = await sender.createCoin({
        params: {
          name: meta.name, symbol, description: meta.description, image, website: meta.website, twitter: meta.twitter,
          telegram: meta.telegram, metadataURI, tradeFeePips, listingOn: !stock,
        },
        quote: stock ? stock.token : "HYPE",
        startTick: stock && tick !== null ? tick : undefined,
      });
      setHash(res.hash);
      setPhase("pending");
      w.options.onTx?.(res.hash);
      const rc = await w.publicClient.waitForTransactionReceipt({ hash: res.hash });
      if (rc.status !== "success") throw new Error("The transaction failed on chain.");
      const c = { coinId: res.coinId, token: res.token, viaRouter: res.mustAcceptCreator };
      setCreated(c);
      setPhase("created");
      w.options.onCreated?.({ ...c, hash: res.hash });
      if (c.viaRouter) refreshPending(c.coinId);
    } catch (e) {
      setPhase("failed");
      setError(errorMessage(e));
    }
  }

  async function accept() {
    if (!created) return;
    setAccepting(true);
    setError("");
    try {
      const sender = await w.prepareWallet();
      const h = await sender.acceptCreator(created.coinId);
      w.options.onTx?.(h);
      await w.publicClient.waitForTransactionReceipt({ hash: h });
      setAccepted(true);
      await refreshPending();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setAccepting(false);
    }
  }

  const iAmPending = Boolean(w.account && pending && pending.toLowerCase() === w.account.toLowerCase());
  // Accepted once pendingCreator is cleared (the contract resets it on accept), or after our own accept confirmed.
  const ZERO = "0x0000000000000000000000000000000000000000";
  const handoverState = accepted || (pending !== undefined && pending.toLowerCase() === ZERO) ? "accepted" : "pending";

  if (phase === "created" && created) {
    return (
      <div>
        <p><strong>{name.trim()}</strong> ({symbol}) is live.</p>
        <p className="hw-muted">Coin id {String(created.coinId)} · token {created.token}</p>
        {created.viaRouter && (
          <div className="hw-card" aria-live="polite">
            <h4>
              Creator role{" "}
              <span className="hw-badge" data-state={handoverState}>{handoverState === "accepted" ? "Accepted" : "Pending your acceptance"}</span>
            </h4>
            {handoverState === "accepted" ? (
              <p className="hw-muted">This wallet is the creator and receives the creator fees.</p>
            ) : (
              <>
                <p className="hw-muted">
                  The coin was created through an integrator contract. Until you accept, creator fees are not yours. Accept the creator
                  role from the wallet that launched ({w.account ? `${w.account.slice(0, 6)}…${w.account.slice(-4)}` : "connect it first"}).
                </p>
                <button className="hw-btn" onClick={accept} disabled={accepting || (w.account !== undefined && pending !== undefined && !iAmPending)}>
                  {accepting ? "Confirm in wallet…" : w.account ? "Accept creator role" : "Connect wallet"}
                </button>
                {w.account && pending !== undefined && !iAmPending && <p className="hw-muted">This wallet is not the proposed creator.</p>}
              </>
            )}
          </div>
        )}
        {error && <p className="hw-error">{error}</p>}
        {hash && <p className="hw-status"><a href={`${w.explorerUrl}/tx/${hash}`} target="_blank" rel="noreferrer noopener">View transaction</a></p>}
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} noValidate>
      <div className="hw-preview" aria-label="Preview">
        {previewImage ? <img src={previewImage} alt="" /> : <span className="hw-ph" />}
        <div>
          <div><strong>{name.trim() || "Coin name"}</strong> <span className="hw-muted">{symbol ? `$${symbol.toUpperCase()}` : "$SYMBOL"}</span></div>
          <div className="hw-muted">{description.trim().slice(0, 80) || "Description"}</div>
        </div>
      </div>
      <label className="hw-field"><span className="hw-label">Name</span>
        <input className="hw-input" value={name} maxLength={64} onChange={(e) => setName(e.target.value)} /></label>
      <label className="hw-field"><span className="hw-label">Symbol</span>
        <input className="hw-input" value={symbol} maxLength={32} onChange={(e) => setSymbol(e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase())} /></label>
      <label className="hw-field"><span className="hw-label">Description</span>
        <textarea className="hw-textarea" value={description} maxLength={1000} onChange={(e) => setDescription(e.target.value)} /></label>
      <label className="hw-field"><span className="hw-label">Image (PNG, JPG, GIF or WebP, up to 1.5 MB)</span>
        <input className="hw-input" type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
      {!file && (
        <label className="hw-field"><span className="hw-label">Or an image link</span>
          <input className="hw-input" value={imageUrl} placeholder="https:// or ipfs://" onChange={(e) => setImageUrl(e.target.value)} /></label>
      )}
      <label className="hw-field"><span className="hw-label">Quote</span>
        <select className="hw-select" value={quote} onChange={(e) => setQuote(e.target.value)}>
          {quotes.map((s) => <option key={s} value={s}>{s}</option>)}
        </select></label>
      {stock && (
        <label className="hw-field"><span className="hw-label">Opening market cap (in {stock.symbol})</span>
          <input className="hw-input" inputMode="decimal" value={mcap} placeholder="e.g. 100" onChange={(e) => setMcap(e.target.value.replace(/[^0-9.]/g, ""))} />
          <span className="hw-muted">{tick === null ? "Enter a market cap this quote can open at." : `Opening tick ${tick}`}</span></label>
      )}
      <details className="hw-field"><summary className="hw-label">Links (optional)</summary>
        <input className="hw-input" style={{ marginBottom: 6 }} placeholder="Website https://…" value={website} onChange={(e) => setWebsite(e.target.value)} />
        <input className="hw-input" style={{ marginBottom: 6 }} placeholder="X / Twitter https://…" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
        <input className="hw-input" placeholder="Telegram https://…" value={telegram} onChange={(e) => setTelegram(e.target.value)} />
      </details>
      <div className="hw-lines">
        <div className="hw-line"><span>Coin trade fee</span><span>{tradeFeePips / 10_000}%</span></div>
        <div className="hw-line"><span>Integrator fee</span><span>{w.integrator ? `${w.integrator.feeBps} bps` : "0 bps"}</span></div>
      </div>
      {viaRouter && <p className="hw-muted">After launch you accept the creator role in a second transaction.</p>}
      {error && <p className="hw-error" role="alert">{error}</p>}
      <button className="hw-btn" type="submit" disabled={busy}>
        {phase === "wallet" ? "Confirm in wallet…" : phase === "pending" ? "Pending…" : w.account ? "Launch" : "Connect wallet"}
      </button>
      {phase === "pending" && hash && (
        <div className="hw-status" role="status">Transaction pending. <a href={`${w.explorerUrl}/tx/${hash}`} target="_blank" rel="noreferrer noopener">View</a></div>
      )}
    </form>
  );
}

const Wrapped = withProvider<HavenLaunchFormProps>(Inner);

/** Launch form: name, symbol, image, quote (HYPE or a stock token), preview. Works standalone or inside <HavenWidgetProvider>. */
export function HavenLaunchForm(props: HavenLaunchFormProps) {
  return (
    <>
      <style>{CSS}</style>
      <Wrapped {...props} />
    </>
  );
}
