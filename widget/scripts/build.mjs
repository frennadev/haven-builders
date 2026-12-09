// Builds dist/haven-widget.js (script tag, IIFE, React bundled), dist/haven-widget.preact.js (leaner, preact/compat)
// and dist/index.js (ESM library, react/viem external).
import { build } from "esbuild";
import { gzipSync } from "node:zlib";
import { readFileSync, mkdirSync, rmSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const p = (...a) => join(root, ...a);
const sdk = p("..", "sdk", "src", "index.ts");
const viem = p("node_modules", "viem");

rmSync(p("dist"), { recursive: true, force: true });
mkdirSync(p("dist"), { recursive: true });

const common = {
  bundle: true,
  minify: true,
  legalComments: "none",
  target: "es2020",
  jsx: "automatic",
  logLevel: "warning",
  define: { "process.env.NODE_ENV": '"production"' },
};
const alias = { "@havenhl/sdk": sdk, viem };

await build({ ...common, entryPoints: [p("src/global.ts")], outfile: p("dist/haven-widget.js"), format: "iife", platform: "browser", alias });
await build({
  ...common,
  entryPoints: [p("src/global.ts")],
  outfile: p("dist/haven-widget.preact.js"),
  format: "iife",
  platform: "browser",
  alias: { ...alias, react: "preact/compat", "react-dom/client": "preact/compat/client", "react-dom": "preact/compat", "react/jsx-runtime": "preact/jsx-runtime" },
});
await build({
  ...common,
  minify: false,
  entryPoints: [p("src/index.ts")],
  outfile: p("dist/index.js"),
  format: "esm",
  platform: "browser",
  external: ["react", "react-dom", "react/jsx-runtime", "viem", "viem/*"],
  alias: { "@havenhl/sdk": sdk },
});

for (const f of ["haven-widget.js", "haven-widget.preact.js"]) {
  const b = readFileSync(p("dist", f));
  console.log(`${f}: ${(statSync(p("dist", f)).size / 1024).toFixed(1)} KB, ${(gzipSync(b).length / 1024).toFixed(1)} KB gzip`);
}
