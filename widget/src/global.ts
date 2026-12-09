import { mount, autoMount } from "./mount.js";

const api = { mount, autoMount };
(globalThis as { HavenWidget?: typeof api }).HavenWidget = api;

if (typeof document !== "undefined") {
  const run = () => autoMount();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
}
export default api;
