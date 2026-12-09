// Sandbox only. Open trading, then quote, buy and sell a stock-quoted coin through the router with an integrator fee.
import { loadEnv, makeClients, requireSandbox } from "../src/env.js";
import { dealStockToken, openTrading } from "../src/sandbox.js";
import { QUOTE2, loadState } from "../src/state.js";
import { erc20Abi } from "@havenhl/sdk";
import { check, fmt, step } from "../src/log.js";
import type { Address } from "viem";

const env = loadEnv();
requireSandbox(env);
const { haven, publicClient, walletClient } = makeClients(env);
const state = loadState();
const coinId = BigInt(state.coinId);
const quoteToken = haven.stockToken(state.quote).token;
const bal = (token: Address, who: Address) => publicClient.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [who] }) as Promise<bigint>;

step("Open trading");
// A coin launched through the router has an empty opening batch. Once the opening window and the grace period
// have passed, anyone can settle it and trading opens. The sandbox jumps the clock; on the real chain you wait.
if ((await haven.getStatus(coinId)).stage === "OpeningBatch") await openTrading(publicClient, walletClient, { quote2Factory: QUOTE2.factory, quote2Batch: QUOTE2.batch }, coinId);
const stage = (await haven.getStatus(coinId)).stage;
console.log(`stage: ${stage}`);
check(stage === "Trading", "trading is open");

step("Quote and buy");
await dealStockToken(publicClient, quoteToken, env.account.address, 1_000n * 10n ** 18n);
const amountIn = 10n * 10n ** 18n; // 10 hNVDA
const q = await haven.quoteBuy({ coinId, amountIn, slippageBps: 100 });
console.log(`pay ${fmt(amountIn)}: integrator fee ${fmt(q.integratorFee)}, to pool ${fmt(q.amountToPool)}, coins out ${fmt(q.coinsOut)}, min ${fmt(q.minCoinsOut)}`);
check(q.integratorFee === (amountIn * BigInt(env.integrator.feeBps)) / 10_000n, "integrator fee is feeBps of the input");
check(q.integratorFee + q.amountToPool === amountIn, "fee plus pool amount equals the input");

const feeBefore = await bal(quoteToken, env.integrator.address);
const coinsBefore = await bal(state.token, env.account.address);
const buy = await haven.buy({ coinId, amountIn, slippageBps: 100 });
await publicClient.waitForTransactionReceipt({ hash: buy.hash });
const coinsGot = (await bal(state.token, env.account.address)) - coinsBefore;
console.log(`received ${fmt(coinsGot)} coins`);
check(coinsGot >= q.minCoinsOut, "received at least the minimum");
check((await bal(quoteToken, env.integrator.address)) - feeBefore === q.integratorFee, "the integrator address was paid the quoted fee");

step("Quote and sell");
const sellAmount = coinsGot / 2n;
const sq = await haven.quoteSell({ coinId, coinsIn: sellAmount, slippageBps: 100 });
console.log(`sell ${fmt(sellAmount)}: from pool ${fmt(sq.amountFromPool)}, integrator fee ${fmt(sq.integratorFee)}, you get ${fmt(sq.amountOut)}, min ${fmt(sq.minAmountOut)}`);
check(sq.amountFromPool - sq.integratorFee === sq.amountOut, "output minus integrator fee equals what you get");
const quoteBefore = await bal(quoteToken, env.account.address);
const feeBefore2 = await bal(quoteToken, env.integrator.address);
const sell = await haven.sell({ coinId, coinsIn: sellAmount, slippageBps: 100 });
await publicClient.waitForTransactionReceipt({ hash: sell.hash });
const got = (await bal(quoteToken, env.account.address)) - quoteBefore;
check(got >= sq.minAmountOut, "received at least the minimum");
check((await bal(quoteToken, env.integrator.address)) - feeBefore2 === sq.integratorFee, "the integrator address was paid the quoted sell fee");
