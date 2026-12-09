import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { HavenLaunchForm, HavenTradePanel, HavenWidgetProvider, type Theme } from "@havenhl/widget";

const INTEGRATOR = "0x0000000000000000000000000000000000000001"; // your fee address
const theme: Theme = { accent: "#7c3aed", radius: "14px", fontFamily: "Inter, system-ui, sans-serif" };

function App() {
  const [coinId, setCoinId] = useState("1");
  return (
    // One provider shares the wallet and settings with both components.
    <HavenWidgetProvider integrator={INTEGRATOR} feeBps={50} theme={theme} onCreated={(c) => setCoinId(String(c.coinId))}>
      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", maxWidth: 960, margin: "0 auto" }}>
        <HavenLaunchForm quotes={["HYPE", "hNVDA"]} />
        <HavenTradePanel coinId={coinId} />
      </div>
    </HavenWidgetProvider>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
