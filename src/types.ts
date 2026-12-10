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

export interface TrafficWindow {
  windowEnd: string;
  phone: number;
  tablet: number;
  desktop: number;
  total: number;
}

export interface TrafficAlert {
  start: string;
  end: string;
  peakCount: number;
}

export interface ProductStat {
  productId: number;
  productName: string;
  views: number;
  addToCart: number;
  addToCartRate: number | null;
}

export interface TrafficReport {
  since: string;
  generatedAt: string;
  totals: { phone: number; tablet: number; desktop: number };
  uniqueCustomers: number;
  windows: TrafficWindow[];
  alerts: TrafficAlert[];
  products: ProductStat[];
}

export interface SalesPeriod {
  key: string;
  label: string;
  since: string;
  orders: number;
  fulfilled: number;
  revenue: number;
  averageOrder: number;
}

export interface SalesSummary {
  generatedAt: string;
  periods: SalesPeriod[];
}
