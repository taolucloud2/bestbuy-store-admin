/** One item in an order, as saved by order-service. */
export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

/** An order stored in Cosmos DB. */
export interface Order {
  id: string;
  customerId?: string;
  customerName?: string; // only in early test orders
  items: OrderItem[];
  total: number;
  status: "pending" | "processing" | "fulfilled";
  createdAt: string;
  processingAt?: string;
  fulfilledAt?: string;
}

/** Which orders to show in the list. */
export type OrderFilter = "open" | "fulfilled" | "all";
