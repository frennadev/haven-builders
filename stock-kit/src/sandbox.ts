import { encodeAbiParameters, keccak256, parseAbi, toHex, type Address, type Hash, type PublicClient, type WalletClient } from "viem";

type Rpc = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> };
const raw = (c: PublicClient) => c as unknown as Rpc;

/** Give an account HYPE (anvil cheat; local fork only). */
export async function dealHype(c: PublicClient, who: Address, wei: bigint): Promise<void> {
  await raw(c).request({ method: "anvil_setBalance", params: [who, toHex(wei)] });
}

/**
 * Give an account stock tokens by writing the token's balance mapping directly (anvil cheat; local fork only).
 * Haven stock tokens keep `balances` at storage slot 0. Total supply is not adjusted, which is fine for a sandbox.
 */
export async function dealStockToken(c: PublicClient, token: Address, who: Address, amount: bigint): Promise<void> {
  const slot = keccak256(encodeAbiParameters([{ type: "address" }, { type: "uint256" }], [who, 0n]));
  await raw(c).request({ method: "anvil_setStorageAt", params: [token, slot, toHex(amount, { size: 32 })] });
  const bal = (await c.readContract({ address: token, abi: parseAbi(["function balanceOf(address) view returns (uint256)"]), functionName: "balanceOf", args: [who] })) as bigint;
  if (bal !== amount) throw new Error(`could not deal ${token}: balance is ${bal}, expected ${amount} (storage layout differs)`);
}

/** Move the fork's clock forward and mine a block. */
export async function warp(c: PublicClient, secs: number): Promise<void> {
  await raw(c).request({ method: "evm_increaseTime", params: [secs] });
  await raw(c).request({ method: "evm_mine", params: [] });
}

const batchAbi = parseAbi(["function settle(uint256 coinId)"]);
const factoryViewAbi = parseAbi([
  "function window(uint256 coinId) view returns (uint64 openAt, uint64 closeAt)",
  "function settleGraceSecs() view returns (uint64)",
]);

/**
 * A stock-quoted coin opens with a short opening window (about 5 minutes). A coin launched through the router has no
 * commitments, so once the window and the grace period pass anyone can call `settle` on the batch and trading opens.
 * On a fork we jump the clock; on the real chain you just wait.
 */
export async function openTrading(c: PublicClient, w: WalletClient, addrs: { quote2Factory: Address; quote2Batch: Address }, coinId: bigint): Promise<Hash> {
  const [, closeAt] = (await c.readContract({ address: addrs.quote2Factory, abi: factoryViewAbi, functionName: "window", args: [coinId] })) as readonly [bigint, bigint];
  const grace = (await c.readContract({ address: addrs.quote2Factory, abi: factoryViewAbi, functionName: "settleGraceSecs" })) as bigint;
  const block = await c.getBlock();
  const wait = Number(closeAt + grace) - Number(block.timestamp) + 2;
  if (wait > 0) await warp(c, wait);
  const hash = await w.writeContract({ address: addrs.quote2Batch, abi: batchAbi, functionName: "settle", args: [coinId], account: w.account!, chain: w.chain ?? null });
  await c.waitForTransactionReceipt({ hash });
  return hash;
}
