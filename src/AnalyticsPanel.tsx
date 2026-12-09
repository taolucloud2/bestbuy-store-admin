import { useCallback, useEffect, useState } from "react";
import { fetchTraffic } from "./api";
import { TrafficReport } from "./types";

const RANGES = [
  { value: 15, label: "15 min" },
  { value: 60, label: "1 hour" },
  { value: 1440, label: "24 hours" },
];

const REFRESH_MS = 15000;
const RECENT_WINDOWS = 12;
const TOP_PRODUCTS = 5;

function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function percent(part: number, total: number): string {
  return total > 0 ? `${Math.round((part / total) * 100)}%` : "0%";
}

export default function AnalyticsPanel() {
  const [minutes, setMinutes] = useState(60);
  const [report, setReport] = useState<TrafficReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    try {
      setReport(await fetchTraffic(minutes));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Could not load analytics. Order processing is not affected.");
    } finally {
      setLoading(false);
    }
  }, [minutes]);

  // Separate timer from orders, so an analytics failure never blocks fulfillment
  useEffect(() => {
    setLoading(true);
    loadReport();
    const timer = setInterval(loadReport, REFRESH_MS);
    return () => clearInterval(timer);
  }, [loadReport]);

  const totals = report?.totals ?? { phone: 0, tablet: 0, desktop: 0 };
  const totalEvents = totals.phone + totals.tablet + totals.desktop;
  const recentWindows = report
    ? report.windows.slice(-RECENT_WINDOWS).reverse()
    : [];
  const topProducts = report ? report.products.slice(0, TOP_PRODUCTS) : [];

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="page-title">Traffic Analytics</h2>
        <div role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button
              key={r.value}
              className={
                minutes === r.value ? "btn btn-primary" : "btn btn-secondary"
              }
              aria-pressed={minutes === r.value}
              onClick={() => setMinutes(r.value)}
            >
              {r.label}
            </button>
          ))}{" "}
          <button className="btn btn-secondary" onClick={loadReport}>
            Refresh
          </button>
        </div>
      </div>

      {loading && !report && <p>Loading analytics...</p>}
      {error && <p className="status-error">{error}</p>}

      {report && (
        <>
          <p className="analytics-updated">
            Last updated {clock(report.generatedAt)} · Data from Azure Stream
            Analytics · New activity appears within about 1–2 minutes
          </p>

          <section className="stat-grid" aria-label="Summary">
            <div className="stat-card">
              <span className="stat-label">Total events</span>
              <span className="stat-value">{totalEvents}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Unique customers</span>
              <span className="stat-value">{report.uniqueCustomers}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Phone</span>
              <span className="stat-value">{totals.phone}</span>
              <span className="stat-note">
                {percent(totals.phone, totalEvents)}
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Tablet</span>
              <span className="stat-value">{totals.tablet}</span>
              <span className="stat-note">
                {percent(totals.tablet, totalEvents)}
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Desktop</span>
              <span className="stat-value">{totals.desktop}</span>
              <span className="stat-note">
                {percent(totals.desktop, totalEvents)}
              </span>
            </div>
          </section>

          <section className="analytics-section">
            <h3>Traffic alerts</h3>
            <p className="stat-note">
              Triggered when there are 3 or more events within 10 seconds.
            </p>
            {report.alerts.length === 0 ? (
              <p>No alerts in this period.</p>
            ) : (
              <ul className="alert-list">
                {report.alerts.map((alert) => (
                  <li key={alert.start} className="alert-item">
                    <strong>High traffic</strong> {clock(alert.start)} –{" "}
                    {clock(alert.end)} · peak {alert.peakCount} events in 10
                    seconds
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="analytics-section">
            <h3>Top products</h3>
            {topProducts.length === 0 ? (
              <p>No product activity in this period.</p>
            ) : (
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Views</th>
                    <th>Added to cart</th>
                    <th>Add-to-cart rate</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((product, index) => (
                    <tr key={product.productId}>
                      <td>{index + 1}</td>
                      <td>{product.productName}</td>
                      <td>{product.views}</td>
                      <td>{product.addToCart}</td>
                      <td>
                        {product.addToCartRate === null
                          ? "—"
                          : `${product.addToCartRate}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="analytics-section">
            <h3>Traffic by device (10-second windows)</h3>
            {recentWindows.length === 0 ? (
              <p>No traffic in this period.</p>
            ) : (
              <table className="cart-table">
                <thead>
                  <tr>
                    <th>Window end</th>
                    <th>Phone</th>
                    <th>Tablet</th>
                    <th>Desktop</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentWindows.map((window) => (
                    <tr key={window.windowEnd}>
                      <td>{clock(window.windowEnd)}</td>
                      <td>{window.phone}</td>
                      <td>{window.tablet}</td>
                      <td>{window.desktop}</td>
                      <td>{window.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </>
  );
}
