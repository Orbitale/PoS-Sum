// Prices and totals are in cents, weights in kilograms.

export interface Category {
	id: string;
	label: string;
	color: string;
}

export interface CreateCategoryPayload {
	id: string;
	label: string;
	color: string;
}

export interface UpdateCategoryPayload {
	id: string;
	label: string;
	color: string;
}

export interface ConfigurationEntry {
	id: string;
	name: string;
	value: string;
}

export interface Product {
	id: string;
	name: string;
	price: number;
	category_id: string;
	available: boolean;
	/** When false, the price is only a suggestion and can be changed on each order. */
	fixed_price: boolean;
	/** VAT rate in percent (0–100, up to 2 decimal places). */
	vat: number;
}

export type PaymentMethod = 'cash' | 'card' | 'check';

export interface Order {
	id: string;
	created_at: string;
	total: number;
	/** Total VAT in cents (fixed at checkout). */
	vat_total: number;
	payment_method: PaymentMethod;
	weight: number | null;
	customer_details: string;
}

export interface OrderItem {
	id: string;
	order_id: string;
	product_id: string;
	product_name: string;
	unit_price: number;
	quantity: number;
	total: number;
	comment: string;
	/** VAT rate in percent (0–100, up to 2 decimal places), copied at sale time. */
	vat: number;
}

export interface OrderWithItems extends Order {
	items: OrderItem[];
}

export interface CreateOrderItemPayload {
	product_id: string;
	product_name: string;
	unit_price: number;
	quantity: number;
	comment?: string;
	vat?: number;
}

export interface CreateOrderPayload {
	items: CreateOrderItemPayload[];
	payment_method: PaymentMethod;
	weight?: number | null;
	customer_details?: string;
	/** The pending order being checked out: it is removed in the same transaction. */
	pending_order_id?: string | null;
}

/** A line of a pending order, with what the sales screen needs to rebuild it. */
export interface PendingOrderItem {
	product_id: string;
	product_name: string;
	category_id: string;
	fixed_price: boolean;
	unit_price: number;
	quantity: number;
	comment: string;
	vat: number;
}

/** An order being taken on the sales screen: not a sale until it is checked out. */
export interface PendingOrder {
	id: string;
	/** ISO-8601, UTC: when the pending order was first saved. */
	created_at: string;
	weight: number | null;
	items: PendingOrderItem[];
}

export interface SavePendingOrderPayload {
	id: string;
	items: PendingOrderItem[];
	weight?: number | null;
}

export interface UpdateOrderPayload {
	id: string;
	weight?: number | null;
	customer_details: string;
}

export interface CreateProductPayload {
	name: string;
	price: number;
	category_id: string;
	fixed_price?: boolean;
	vat?: number;
}

export interface UpdateProductPayload {
	id: string;
	name: string;
	price: number;
	category_id: string;
	available: boolean;
	fixed_price: boolean;
	vat?: number;
}

export interface AppVersion {
	version: string;
	os: string;
	arch: string;
}

export interface ProductSalesSummary {
	product_id: string;
	product_name: string;
	total_quantity: number;
	total_revenue: number;
}

export interface PaymentMethodBreakdown {
	payment_method: PaymentMethod;
	total_revenue: number;
	transaction_count: number;
}

export interface DashboardSummary {
	total_revenue: number;
	total_transactions: number;
	per_product: ProductSalesSummary[];
	per_payment_method: PaymentMethodBreakdown[];
}

export interface CartItem {
	product: Product;
	quantity: number;
	/** Can differ from product.price when the price was changed for this order. */
	unitPrice: number;
	comment: string;
}
