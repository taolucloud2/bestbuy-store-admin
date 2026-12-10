import { useState } from "react";
import OrdersPanel from "./OrdersPanel";
import AnalyticsPanel from "./AnalyticsPanel";

type Tab = "orders" | "analytics";

const TABS: { value: Tab; label: string }[] = [
  { value: "orders", label: "Orders" },
  { value: "analytics", label: "Analytics" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("orders");

  return (
    <>
      <header className="admin-header">
        <h1>Best Buy Store Admin poratal</h1>
        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map((t) => (
            <button
              key={t.value}
              className={tab === t.value ? "admin-tab active" : "admin-tab"}
              aria-current={tab === t.value ? "page" : undefined}
              onClick={() => setTab(t.value)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="container">
        {tab === "orders" ? <OrdersPanel /> : <AnalyticsPanel />}
      </main>

      <footer className="footer">
        Best Buy Store Admin &middot; CST8915 cloud-native prototype
      </footer>
    </>
  );
}
