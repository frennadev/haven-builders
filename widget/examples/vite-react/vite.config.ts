import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Inside this repo the widget and SDK are aliased to source. In your own app: `import ... from "@havenhl/widget"`.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@havenhl/widget": here("../../src/index.ts"),
      "@havenhl/sdk": here("../../../sdk/src/index.ts"),
      viem: here("./node_modules/viem"),
    },
    dedupe: ["react", "react-dom", "viem"],
  },
});
