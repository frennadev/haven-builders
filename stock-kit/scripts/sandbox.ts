// The testnet sandbox: a local anvil fork of Elysium mainnet (chain 99901) with funded test accounts, running the
// examples end to end against the deployed router. Everything happens on the local fork; nothing is sent to the real chain.
//
//   npm run sandbox              start a fork, run the examples, stop the fork
//   npm run sandbox -- --keep    start a fork, fund accounts and leave it running (RPC http://127.0.0.1:8545)
//   npm run sandbox -- --port 8546 --fork-url https://your-rpc
import { spawn, type ChildProcess } from "node:child_process";
import { createPublicClient, http, parseEther } from "viem";
import { rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MAINNET_ADDRESSES, ELYSIUM_RPC } from "@havenhl/sdk";
import { anvilAccount } from "../src/env.js";
import { dealHype } from "../src/sandbox.js";

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string, d: string) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const port = opt("port", "8545");
const forkUrl = opt("fork-url", process.env.FORK_URL ?? ELYSIUM_RPC);
const keep = flag("keep");
const rpc = `http://127.0.0.1:${port}`;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROUTER = MAINNET_ADDRESSES.integratorRouter!;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let anvil: ChildProcess | undefined;
const stop = () => { if (anvil && !anvil.killed) anvil.kill("SIGTERM"); };
process.on("SIGINT", () => { stop(); process.exit(130); });

async function startFork() {
  // --hardfork cancun: the public RPC's blocks lack the blob-gas fields newer anvil forks expect, and Uniswap v4 needs transient storage.
  // The User-Agent is required by the public RPC. Retries ride out its rate limit (HTTP 429).
  anvil = spawn("anvil", [
    "--fork-url", forkUrl,
    "--fork-header", "User-Agent: haven-stock-kit-sandbox/0.1",
    "--hardfork", "cancun",
    "--port", port,
    "--retries", "20", "--fork-retry-backoff", "1500",
    "--compute-units-per-second", "100",
    "--silent",
  ], { stdio: ["ignore", "inherit", "inherit"] });
  anvil.on("exit", (c) => { if (c) { console.error(`anvil exited with ${c}`); process.exit(1); } });
  const client = createPublicClient({ transport: http(rpc) });
  for (let i = 0; i < 60; i++) {
    try { await client.getChainId(); return client; } catch { await sleep(500); }
  }
  throw new Error("anvil did not start (is `anvil` installed? https://getfoundry.sh)");
}

function run(file: string): Promise<number> {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, ["--import", "tsx", join(root, "examples", file)], {
      cwd: root, stdio: "inherit", env: { ...process.env, RPC_URL: rpc },
    });
    p.on("exit", (c) => resolve(c ?? 1));
  });
}

console.log(`Starting a local fork of ${forkUrl} on ${rpc} ...`);
const client = await startFork();
try {
  const chainId = await client.getChainId();
  if (chainId !== 99901) throw new Error(`expected chain 99901 (Elysium), the fork reports ${chainId}`);
  const code = await client.getCode({ address: ROUTER });
  if (!code || code === "0x") throw new Error(`the integrator router ${ROUTER} has no code on this fork`);
  console.log(`fork ready at block ${await client.getBlockNumber()}; router ${ROUTER} found`);

  // Fund the test accounts with HYPE (anvil cheat). Stock tokens are dealt by the examples that need them.
  for (const i of [1, 2]) await dealHype(client, anvilAccount(i).address, parseEther("1000"));
  console.log(`funded ${anvilAccount(1).address} (trader) and ${anvilAccount(2).address} (integrator payout)`);
  rmSync(join(root, ".sandbox"), { recursive: true, force: true });

  if (keep) {
    console.log(`\nFork left running. Use RPC_URL=${rpc}. Ctrl-C to stop.`);
    await new Promise(() => {});
  }

  const examples = [
    "01-list-stock-tokens.ts", "02-opening-tick.ts", "03-launch-through-router.ts", "04-accept-creator.ts",
    "05-quote-buy-sell.ts", "06-status-and-stats.ts",
  ];
  const results: [string, boolean][] = [];
  for (const f of examples) {
    console.log(`\n######## ${f}`);
    let code = await run(f);
    // The public RPC can rate-limit the fork's reads; a second try after a pause usually passes.
    if (code !== 0 && f !== "03-launch-through-router.ts" && f !== "05-quote-buy-sell.ts") { await sleep(3000); code = await run(f); }
    results.push([f, code === 0]);
    if (code !== 0) break;
  }
  console.log("\n==== sandbox results");
  for (const [f, ok] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${f}`);
  const allPassed = results.length === examples.length && results.every(([, ok]) => ok);
  console.log(allPassed ? "\nAll examples passed on the local fork." : "\nSome examples failed.");
  process.exitCode = allPassed ? 0 : 1;
} finally {
  stop();
}
