// Declarations are generated under dist/types/{widget,sdk}/src. Keep only the widget's, move them to dist/types, and
// point every SDK import at the package name so consumers get types from the published @havenhl/sdk.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const types = join(root, "dist", "types");
if (existsSync(join(types, "widget", "src"))) {
  cpSync(join(types, "widget", "src"), types, { recursive: true });
  rmSync(join(types, "widget"), { recursive: true, force: true });
  rmSync(join(types, "sdk"), { recursive: true, force: true });
}
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
let n = 0;
for (const f of walk(types)) {
  if (!f.endsWith(".d.ts")) continue;
  const s = readFileSync(f, "utf8");
  const out = s.replace(/(from\s+|import\()(["'])(\.[^"']*sdk\/src\/[^"']+)\2/g, (_m, pre, q) => `${pre}${q}@havenhl/sdk${q}`);
  if (out !== s) { writeFileSync(f, out); n++; }
}
console.log(`types: rewrote SDK imports in ${n} file(s)`);
