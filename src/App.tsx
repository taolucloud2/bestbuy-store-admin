import { useCallback, useEffect, useState } from "react";
import { fetchOrders, formatPrice, formatTime, fulfillOrder } from "./api";
import { Order, OrderFilter } from "./types";

const FILTERS: { value: OrderFilter; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "fulfilled", label: "Fulfilled" },
  { value: "all", label: "All" },
];

export default function App() {
  const [filter, setFilter] = useState<OrderFilter>("open");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await fetchOrders(filter));
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Could not load orders. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // Load now, then refresh every 5 seconds so new orders appear automatically
  useEffect(() => {
    setLoading(true);
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [loadOrders]);

  async function handleComplete(order: Order) {
    setBusyId(order.id);
    setMessage(null);
    try {
      await fulfillOrder(order.id);
      setMessage(`Order ${order.id.slice(0, 8)} marked as fulfilled.`);
      await loadOrders();
    } catch (err) {
      console.error(err);
      setMessage((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1>Best Buy Store Admin</h1>
      </header>

      <main className="container">
        <div className="admin-toolbar">
          <h2 className="page-title">Orders</h2>
          <div role="group" aria-label="Filter orders">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={
                  filter === f.value ? "btn btn-primary" : "btn btn-secondary"
                }
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}{" "}
            <button className="btn btn-secondary" onClick={loadOrders}>
              Refresh
            </button>
          </div>
        </div>

        <p aria-live="polite" className="admin-message">
          {message}
        </p>

        {loading && <p>Loading orders...</p>}
        {error && <p className="status-error">{error}</p>}
        {!loading && !error && orders.length === 0 && <p>No orders to show.</p>}

        {orders.length > 0 && (
          <table className="cart-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Placed</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td title={order.id}>{order.id.slice(0, 8)}</td>
                  <td>{order.customerId || order.customerName || "-"}</td>
                  <td>
                    <ul className="admin-items">
                      {order.items.map((item) => (
                        <li key={item.productId}>
                          {item.name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{formatPrice(order.total)}</td>
                  <td>{formatTime(order.createdAt)}</td>
                  <td>
                    <span className={`badge badge-${order.status}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {order.status !== "fulfilled" && (
                      <button
                        className="btn btn-primary"
                        onClick={() => handleComplete(order)}
                        disabled={busyId === order.id}
                        aria-label={`Complete order ${order.id.slice(0, 8)}`}
                      >
                        {busyId === order.id ? "Completing..." : "Complete"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>

      <footer className="footer">
        Best Buy Store Admin &middot; CST8915 cloud-native prototype
      </footer>
    </>
  );
}
