# Haven for Builders

Docs, SDKs and examples for building on Haven on Elysium (chain 99901): launching and trading coins, including coins quoted in stock tokens (hNVDA and the rest), with an optional fee for your own site.

| | |
| --- | --- |
| **SDK** (`@havenhl/sdk`) | TypeScript on viem: launch coins, quote, buy and sell, read status, charts and stock token prices. [sdk/README.md](sdk/README.md) |
| **Widget** (`@havenhl/widget`) | Embeddable, white-label launch form and trade panel. React components or one script tag. [widget/README.md](widget/README.md) |
| **Stock kit** | Runnable examples and a local-fork sandbox for coins quoted in stock tokens. [stock-kit/README.md](stock-kit/README.md) |
| **Public API** | Read-only `/v1` endpoints for coins, prices, charts, stock tokens and integrator stats. [docs/api.md](docs/api.md) |
| **Integrator router** | The contract that adds your address and fee to launches and trades. [docs/integrator-router.md](docs/integrator-router.md) |

## Quickstart

```bash
npm install @havenhl/sdk viem
```

```ts
import { HavenClient } from "@havenhl/sdk";

const haven = new HavenClient({
  walletClient,
  // Your payout address and fee (0 to 100 bps). Omit for no integrator fee.
  integrator: { address: "0xYourPayoutAddress", feeBps: 50 },
});

const q = await haven.quoteBuy({ coinId: 3000001n, amountIn: 10n ** 18n, slippageBps: 100 });
await haven.buy({ coinId: 3000001n, amountIn: 10n ** 18n, slippageBps: 100 });
```

Embed the widget with one script tag:

```html
<div data-haven-widget="launch" data-quotes="HYPE,hNVDA"></div>
<script src="https://havenhl.xyz/widget/haven-widget.js"></script>
```

## Try it on a local fork

The stock kit starts a local anvil fork of Elysium mainnet and runs its examples against the deployed integrator router. It never sends anything to the real chain.

```bash
cd stock-kit && npm install && npm run sandbox
```

## Links

- Haven: https://havenhl.xyz
- Builders page: https://havenhl.xyz/builders
- Public API base: https://haven-api-hwim.onrender.com/v1

## License

[MIT](LICENSE)
