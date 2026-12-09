# @havenhl/widget

An embeddable launch form and trade panel for Haven coins on Elysium (chain 99901). It is white-label: no Haven branding is shown unless you add it. It is built on [`@havenhl/sdk`](../sdk) and is installed from npm with `npm install @havenhl/widget`.

- `HavenLaunchForm`: name, symbol, image, quote (HYPE or a stock token such as hNVDA), preview, launch. When the coin is created through your integrator address, the form then shows the **accept creator** step with a button, and a pending/accepted state read from the chain.
- `HavenTradePanel`: buy and sell tabs, live quote, Haven fee / integrator fee / min received as numbers, slippage, transaction status.
- Works with an injected EIP-1193 wallet (`window.ethereum`) or a viem `walletClient` you pass in. It switches the wallet to Elysium, adding the chain if the wallet doesn't know it.

## Build

```bash
cd widget
npm install
npm test            # unit tests
npm run build       # dist/haven-widget.js (script tag), dist/haven-widget.preact.js, dist/index.js + types
```

## Script tag

```html
<div id="trade"></div>
<script src="/haven-widget.js"></script>
<script>
  HavenWidget.mount(document.getElementById("trade"), {
    type: "trade",                 // or "launch"
    coinId: 12,
    integrator: "0xYourFeeAddress",
    feeBps: 50,                    // 0 to 100, clamped
    theme: { accent: "#7c3aed", logo: "https://example.com/logo.svg" },
  });
</script>
```

Or with data attributes (mounted on page load):

```html
<div data-haven-widget="launch"
     data-integrator="0xYourFeeAddress" data-fee-bps="50"
     data-quotes="HYPE,hNVDA" data-theme-accent="#7c3aed"></div>
```

`HavenWidget.mount(el, options)` returns `{ update(partial), unmount() }`. `HavenWidget.autoMount(scope?)` mounts any `[data-haven-widget]` elements added later. The widget renders in a shadow root, so your page styles don't leak in or out.

Data attributes: `data-haven-widget` (`launch` | `trade`), `data-integrator`, `data-fee-bps`, `data-coin-id`, `data-quote`, `data-quotes` (comma separated), `data-slippage-bps`, `data-trade-fee-pips`, `data-api-url`, `data-rpc-url`, `data-explorer-url`, and `data-theme-<name>` for `accent`, `accent-text`, `background`, `surface`, `text`, `muted-text`, `border`, `danger`, `radius`, `font-family`, `logo`, `logo-alt`.

## React

```tsx
import { HavenWidgetProvider, HavenLaunchForm, HavenTradePanel } from "@havenhl/widget";

<HavenWidgetProvider integrator="0xYourFeeAddress" feeBps={50} theme={{ accent: "#7c3aed" }}>
  <HavenLaunchForm quotes={["HYPE", "hNVDA"]} />
  <HavenTradePanel coinId={12} />
</HavenWidgetProvider>
```

Each component also works alone with the same props (it creates its own provider). Pass `walletClient` (a viem wallet client with an account) or `provider` (EIP-1193) to use your own wallet; otherwise `window.ethereum` is used.

## Options

| Option | Applies to | Notes |
| --- | --- | --- |
| `integrator` | both | Address that receives your fee. Without a valid, non-zero address there is no integrator fee and coins are not created through the router. |
| `feeBps` | both | Your fee in basis points, clamped to 0 to 100. |
| `coinId` | trade | Required for the trade panel. |
| `quote` | launch | Default quote: `HYPE` or a stock token symbol (default `HYPE`). |
| `quotes` | launch | Quotes the creator can pick (default: HYPE and every stock token). |
| `slippageBps` | trade | Default slippage, clamped to 0 to 5000 (default 100). |
| `tradeFeePips` | launch | The coin's trade fee, clamped to Haven's allowed range. |
| `theme` | both | `accent`, `accentText`, `background`, `surface`, `text`, `mutedText`, `border`, `danger`, `radius`, `fontFamily`, `logo` (https/data URL string, or a React node), `logoAlt`. Values are checked before they reach CSS. |
| `walletClient` / `provider` | both | Your viem wallet client or EIP-1193 provider. |
| `apiUrl`, `rpcUrl`, `explorerUrl` | both | Override the Haven API, the RPC and the explorer links. |
| `uploadImage(file)` / `pinMetadata(meta)` | launch | Use your own storage instead of the Haven API. Each returns a link. |
| `onTx(hash)` / `onCreated({coinId, token, hash, viaRouter})` | both / launch | Callbacks. |

## Notes

- **Creator role.** A coin created through your integrator address is first held by the router, which proposes the launching wallet as the creator. Until that wallet sends `acceptCreator`, creator fees are not its own. The launch form shows this step and checks `pendingCreator` until it clears.
- **Stock tokens as the quote.** Stock tokens open at a market cap you choose (in units of that stock token); the form converts it to an opening tick. Creating needs a small approval first.
- **Fee lines.** Haven's fee is derived from the coin's trade fee as reported by the API; if the API can't be reached the line shows `n/a`. The integrator fee and min received come straight from the SDK quote.
- **Browser RPC.** The widget uses its own transport with no `User-Agent` header, because the public RPC's CORS rules reject it. Use `rpcUrl` if you have your own endpoint.
- **Bundle size.** The script-tag build bundles React, viem and the SDK (about 600 KB, 193 KB gzip). `dist/haven-widget.preact.js` swaps React for Preact (about 400 KB, 133 KB gzip). With the React library build (`dist/index.js`) your app supplies React and viem.
- **Examples.** `examples/script-tag/index.html` and `examples/vite-react/`.
