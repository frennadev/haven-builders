import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  resolve: { alias: { "@havenhl/sdk": here("../sdk/src/index.ts"), viem: here("./node_modules/viem") } },
  test: { include: ["test/**/*.test.{ts,tsx}"], environment: "node" },
});
