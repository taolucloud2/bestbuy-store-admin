import { Order, OrderFilter, SalesSummary, TrafficReport } from "./types";

/** List orders (nginx forwards /makeline to makeline-service). */
export async function fetchOrders(filter: OrderFilter): Promise<Order[]> {
  const response = await fetch(`/makeline/orders?status=${filter}`);
  if (!response.ok)
    throw new Error(`Failed to load orders (${response.status})`);
  return response.json();
}

/** Mark an order as fulfilled. */
export async function fulfillOrder(id: string): Promise<Order> {
  const response = await fetch(`/makeline/orders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "fulfilled" }),
  });
  if (response.status === 409) {
    const body = await response.json();
    throw new Error(body.error || "Order was already updated");
  }
  if (!response.ok)
    throw new Error(`Failed to update order (${response.status})`);
  return response.json();
}

/** Format a number as Canadian dollars, e.g. $1,299.99 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}

/** Format an ISO date as a short local date and time. */
export function formatTime(iso?: string): string {
  return iso ? new Date(iso).toLocaleString("en-CA") : "-";
}

export async function fetchTraffic(minutes: number): Promise<TrafficReport> {
  const res = await fetch(`/analytics/traffic?minutes=${minutes}`);
  if (!res.ok) throw new Error(`Failed to load analytics (${res.status})`);
  return res.json();
}

export async function fetchSalesSummary(): Promise<SalesSummary> {
  const res = await fetch("/makeline/orders/summary");
  if (!res.ok) throw new Error(`Failed to load sales summary (${res.status})`);
  return res.json();
}
