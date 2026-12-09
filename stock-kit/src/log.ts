import { formatUnits } from "viem";

export const fmt = (wei: bigint, decimals = 18, max = 6): string => {
  const s = formatUnits(wei, decimals);
  const [i, f = ""] = s.split(".");
  const frac = f.slice(0, max).replace(/0+$/, "");
  return frac ? `${i}.${frac}` : i;
};
export const step = (n: string) => console.log(`\n== ${n}`);
export function check(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`check failed: ${msg}`);
  console.log(`  ok: ${msg}`);
}
