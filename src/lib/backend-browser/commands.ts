import { version } from '../../../package.json';
import { normalizeVat, orderVatCents, VAT_RANGE_MESSAGE } from '#lib/catalog/vat.ts';
import type {
	AppVersion,
	Category,
	ConfigurationEntry,
	CreateCategoryPayload,
	CreateOrderPayload,
	CreateProductPayload,
	UpdateOrderPayload,
	DashboardSummary,
	OrderItem,
	OrderWithItems,
	PaymentMethod,
	PendingOrder,
	PendingOrderItem,
	SavePendingOrderPayload,
	PaymentMethodBreakdown,
	Product,
	ProductSalesSummary,
	UpdateCategoryPayload,
	UpdateProductPayload
} from '#lib/types.ts';
import {
	DB_NAME,
	STORE_NAMES,
	copyDatabase,
	databaseNames,
	exists,
	getAll,
	promisify,
	restoreDatabase,
	withTransaction
} from './db.ts';
import { BackendError } from './errors.ts';
import {
	CONFIGURATION_DEFAULTS,
	DATASETS,
	configurationOverrideKeys,
	isDatasetId
} from './seed.ts';

/** Same order as SQLite's default collation, which compares strings byte by byte. */
function compare(a: string, b: string): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

async function ensureConfigurationDefaults(store: IDBObjectStore): Promise<void> {
	const ids = new Set(await promisify(store.getAllKeys()));
	for (const entry of CONFIGURATION_DEFAULTS) {
		if (!ids.has(entry.id)) {
			store.add(entry);
		}
	}
}

async function assertCategoryExists(
	tx: IDBTransaction,
	categoryId: string,
	errorPrefix: string
): Promise<void> {
	if (!(await exists(tx.objectStore('categories'), categoryId))) {
		throw new BackendError(`${errorPrefix}: FOREIGN KEY constraint failed`);
	}
}

function vatOrThrow(vat: number | undefined): number {
	try {
		return normalizeVat(vat);
	} catch {
		throw new BackendError(VAT_RANGE_MESSAGE);
	}
}

export async function listConfiguration(): Promise<ConfigurationEntry[]> {
	return withTransaction(['configuration'], 'readwrite', async (tx) => {
		const store = tx.objectStore('configuration');
		await ensureConfigurationDefaults(store);
		return promisify(store.getAll());
	});
}

export async function updateConfiguration(
	payload: Pick<ConfigurationEntry, 'id' | 'value'>
): Promise<ConfigurationEntry> {
	return withTransaction(['configuration'], 'readwrite', async (tx) => {
		const store = tx.objectStore('configuration');
		await ensureConfigurationDefaults(store);
		const entry: ConfigurationEntry | undefined = await promisify(store.get(payload.id));
		if (!entry) {
			throw new BackendError(`Configuration not found: ${payload.id}`);
		}
		entry.value = payload.value;
		store.put(entry);
		return entry;
	});
}

export async function listCategories(): Promise<Category[]> {
	const categories = await getAll<Category>('categories');
	return categories.sort((a, b) => compare(a.label, b.label));
}

export async function createCategory(payload: CreateCategoryPayload): Promise<Category> {
	const category: Category = { id: payload.id, label: payload.label, color: payload.color };
	return withTransaction(['categories'], 'readwrite', async (tx) => {
		const store = tx.objectStore('categories');
		if (await exists(store, category.id)) {
			throw new BackendError('Insert error: UNIQUE constraint failed: categories.id');
		}
		store.add(category);
		return category;
	});
}

export async function updateCategory(payload: UpdateCategoryPayload): Promise<Category> {
	const category: Category = { id: payload.id, label: payload.label, color: payload.color };
	return withTransaction(['categories'], 'readwrite', async (tx) => {
		const store = tx.objectStore('categories');
		if (!(await exists(store, category.id))) {
			throw new BackendError(`Category not found: ${category.id}`);
		}
		store.put(category);
		return category;
	});
}

export async function listProducts(): Promise<Product[]> {
	const products = await getAll<Product>('products');
	return products
		.map((product) => ({ ...product, vat: product.vat ?? 0 }))
		.sort((a, b) => compare(a.category_id, b.category_id) || compare(a.name, b.name));
}

export async function createProduct(payload: CreateProductPayload): Promise<Product> {
	const product: Product = {
		id: crypto.randomUUID(),
		name: payload.name,
		price: payload.price,
		category_id: payload.category_id,
		available: true,
		fixed_price: payload.fixed_price ?? true,
		vat: vatOrThrow(payload.vat)
	};
	return withTransaction(['categories', 'products'], 'readwrite', async (tx) => {
		await assertCategoryExists(tx, product.category_id, 'Insert error');
		tx.objectStore('products').add(product);
		return product;
	});
}

export async function updateProduct(payload: UpdateProductPayload): Promise<Product> {
	const product: Product = {
		id: payload.id,
		name: payload.name,
		price: payload.price,
		category_id: payload.category_id,
		available: payload.available,
		fixed_price: payload.fixed_price,
		vat: vatOrThrow(payload.vat)
	};
	return withTransaction(['categories', 'products'], 'readwrite', async (tx) => {
		const store = tx.objectStore('products');
		if (!(await exists(store, product.id))) {
			throw new BackendError(`Product not found: ${product.id}`);
		}
		await assertCategoryExists(tx, product.category_id, 'Update error');
		store.put(product);
		return product;
	});
}

export async function toggleProductAvailability(productId: string): Promise<boolean> {
	return withTransaction(['products'], 'readwrite', async (tx) => {
		const store = tx.objectStore('products');
		const product: Product | undefined = await promisify(store.get(productId));
		if (!product) {
			throw new BackendError(`Product not found (${productId}): Query returned no rows`);
		}
		product.available = !product.available;
		store.put(product);
		return product.available;
	});
}

export async function deleteProduct(productId: string): Promise<void> {
	return withTransaction(['products'], 'readwrite', async (tx) => {
		const store = tx.objectStore('products');
		if (!(await exists(store, productId))) {
			throw new BackendError(`Product not found: ${productId}`);
		}
		store.delete(productId);
	});
}

export async function deleteCategory(categoryId: string): Promise<void> {
	return withTransaction(['categories', 'products'], 'readwrite', async (tx) => {
		const products = tx.objectStore('products').index('category_id');
		const productCount = await promisify(products.count(categoryId));
		if (productCount > 0) {
			throw new BackendError(
				`Cannot delete category '${categoryId}': it is referenced by ${productCount} product(s)`
			);
		}
		const store = tx.objectStore('categories');
		if (!(await exists(store, categoryId))) {
			throw new BackendError(`Category not found: ${categoryId}`);
		}
		store.delete(categoryId);
	});
}

/**
 * Orders are stored with a status, like in the Tauri app: pending orders are the ones being taken on
 * the sales screen, and are not sales. Orders saved before pending orders existed have no status.
 */
type StoredOrder =
	| (OrderWithItems & { status?: 'completed' })
	| {
			status: 'pending';
			id: string;
			created_at: string;
			total: number;
			weight: number | null;
			items: PendingOrderItem[];
	  };

function isPending(order: StoredOrder): order is Extract<StoredOrder, { status: 'pending' }> {
	return order.status === 'pending';
}

async function completedOrders(): Promise<OrderWithItems[]> {
	const orders = await getAll<StoredOrder>('orders');
	return orders.filter((order): order is OrderWithItems => !isPending(order));
}

function nowUtc(): string {
	// Without milliseconds, like the dates of the Tauri app: CSV exports show them verbatim.
	return new Date().toISOString().replace(/\.\d+Z$/, 'Z');
}

function checkWeight(weight: number | null): number | null {
	if (weight !== null && (!Number.isFinite(weight) || weight < 0)) {
		throw new BackendError('Weight must be a non-negative finite number');
	}
	return weight;
}

/** Deletes the pending order `id`, if there is one: a sale with this id is left untouched. */
async function deletePendingOrderIn(store: IDBObjectStore, id: string): Promise<void> {
	const key = await promisify(store.index('id').getKey(id));
	if (key === undefined) {
		return;
	}
	const order = (await promisify(store.get(key))) as StoredOrder;
	if (isPending(order)) {
		store.delete(key);
	}
}

export async function createOrder(payload: CreateOrderPayload): Promise<OrderWithItems> {
	if (payload.items.length === 0) {
		throw new BackendError('Cannot create an order with no items');
	}
	const weight = payload.weight ?? null;
	if (weight !== null && (!Number.isFinite(weight) || weight < 0)) {
		throw new BackendError('Weight must be a non-negative finite number');
	}

	const orderId = crypto.randomUUID();
	const items = payload.items.map((item): OrderItem => {
		if (item.quantity <= 0) {
			throw new BackendError(`Invalid quantity ${item.quantity} for product ${item.product_id}`);
		}
		return {
			id: crypto.randomUUID(),
			order_id: orderId,
			product_id: item.product_id,
			product_name: item.product_name,
			unit_price: item.unit_price,
			quantity: item.quantity,
			total: item.unit_price * item.quantity,
			comment: item.comment ?? '',
			vat: vatOrThrow(item.vat)
		};
	});
	const order: OrderWithItems = {
		id: orderId,
		// Without milliseconds, like the dates of the Tauri app: CSV exports show them verbatim.
		created_at: nowUtc(),
		total: items.reduce((sum, item) => sum + item.total, 0),
		vat_total: orderVatCents(items),
		payment_method: payload.payment_method,
		weight,
		customer_details: payload.customer_details?.trim() ?? '',
		items
	};

	await withTransaction(['orders'], 'readwrite', async (tx) => {
		const store = tx.objectStore('orders');
		store.add(order);
		if (payload.pending_order_id) {
			await deletePendingOrderIn(store, payload.pending_order_id);
		}
	});
	return order;
}

export async function listPendingOrders(): Promise<PendingOrder[]> {
	const orders = await getAll<StoredOrder>('orders');
	// Orders come in insertion order, which is also the order of their creation dates.
	return orders.filter(isPending).map(({ id, created_at, weight, items }) => ({
		id,
		created_at,
		weight,
		items
	}));
}

/** Creates the pending order, or replaces its lines and weight when it already exists. */
export async function savePendingOrder(payload: SavePendingOrderPayload): Promise<PendingOrder> {
	if (payload.id.trim() === '') {
		throw new BackendError('A pending order needs an id');
	}
	const weight = checkWeight(payload.weight ?? null);
	const items = payload.items.map((item): PendingOrderItem => {
		if (item.quantity <= 0) {
			throw new BackendError(`Invalid quantity ${item.quantity} for product ${item.product_id}`);
		}
		return { ...item, vat: vatOrThrow(item.vat) };
	});
	const total = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

	return withTransaction(['orders'], 'readwrite', async (tx) => {
		const store = tx.objectStore('orders');
		const key = await promisify(store.index('id').getKey(payload.id));
		const existing =
			key === undefined ? undefined : ((await promisify(store.get(key))) as StoredOrder);
		if (existing && !isPending(existing)) {
			throw new BackendError(`Order already checked out: ${payload.id}`);
		}
		const order: StoredOrder = {
			status: 'pending',
			id: payload.id,
			created_at: existing?.created_at ?? nowUtc(),
			total,
			weight,
			items
		};
		if (key === undefined) {
			store.add(order);
		} else {
			store.put(order, key);
		}
		return { id: order.id, created_at: order.created_at, weight, items };
	});
}

/** Removes a pending order; does nothing when there is none with this id. */
export async function deletePendingOrder(orderId: string): Promise<void> {
	await withTransaction(['orders'], 'readwrite', (tx) =>
		deletePendingOrderIn(tx.objectStore('orders'), orderId)
	);
}

export async function updateOrder(payload: UpdateOrderPayload): Promise<OrderWithItems> {
	const weight = payload.weight ?? null;
	if (weight !== null && (!Number.isFinite(weight) || weight < 0)) {
		throw new BackendError('Weight must be a non-negative finite number');
	}

	return withTransaction(['orders'], 'readwrite', async (tx) => {
		const store = tx.objectStore('orders');
		const index = store.index('id');
		const key = await promisify(index.getKey(payload.id));
		if (key === undefined) {
			throw new BackendError(`Order not found: ${payload.id}`);
		}
		const order = (await promisify(store.get(key))) as StoredOrder;
		if (isPending(order)) {
			throw new BackendError(`Order not found: ${payload.id}`);
		}
		const updated: OrderWithItems = {
			...order,
			weight,
			customer_details: payload.customer_details.trim()
		};
		store.put(updated, key);
		return updated;
	});
}

export async function listOrders(): Promise<OrderWithItems[]> {
	const orders = await completedOrders();
	// Orders come in insertion order: reversing them first puts the latest of a same second first.
	return orders
		.reverse()
		.sort((a, b) => compare(b.created_at, a.created_at))
		.map((order) => ({
			...order,
			customer_details: order.customer_details ?? '',
			vat_total: order.vat_total ?? orderVatCents(order.items),
			items: order.items.map((item) => ({ ...item, vat: item.vat ?? 0 }))
		}));
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
	const orders = await completedOrders();
	const perProduct = new Map<string, ProductSalesSummary>();
	const perPaymentMethod = new Map<PaymentMethod, PaymentMethodBreakdown>();

	for (const order of orders) {
		const payment = perPaymentMethod.get(order.payment_method) ?? {
			payment_method: order.payment_method,
			total_revenue: 0,
			transaction_count: 0
		};
		payment.total_revenue += order.total;
		payment.transaction_count += 1;
		perPaymentMethod.set(order.payment_method, payment);

		for (const item of order.items) {
			const sales = perProduct.get(item.product_id) ?? {
				product_id: item.product_id,
				product_name: item.product_name,
				total_quantity: 0,
				total_revenue: 0
			};
			// Orders come in insertion order: products are named after their latest sale.
			sales.product_name = item.product_name;
			sales.total_quantity += item.quantity;
			sales.total_revenue += item.total;
			perProduct.set(item.product_id, sales);
		}
	}

	return {
		total_revenue: orders.reduce((sum, order) => sum + order.total, 0),
		total_transactions: orders.length,
		per_product: [...perProduct.values()].sort((a, b) => b.total_revenue - a.total_revenue),
		per_payment_method: [...perPaymentMethod.values()].sort((a, b) =>
			compare(a.payment_method, b.payment_method)
		)
	};
}

export async function loadDefaultDataset(dataset: string): Promise<void> {
	if (!isDatasetId(dataset)) {
		throw new BackendError(`Unknown default dataset: ${dataset}`);
	}
	const { categories, products, orders, configuration } = DATASETS[dataset];
	const allowedConfig = configurationOverrideKeys();
	for (const id of Object.keys(configuration)) {
		if (!allowedConfig.has(id)) {
			throw new BackendError(`Unknown configuration override: ${id}`);
		}
	}

	await withTransaction(
		['categories', 'products', 'orders', 'configuration'],
		'readwrite',
		async (tx) => {
			tx.objectStore('categories').clear();
			tx.objectStore('products').clear();
			tx.objectStore('orders').clear();

			for (const category of categories) {
				tx.objectStore('categories').put(category);
			}
			for (const product of products) {
				tx.objectStore('products').put(product);
			}
			for (const order of orders) {
				tx.objectStore('orders').add(order);
			}

			await ensureConfigurationDefaults(tx.objectStore('configuration'));
			const configStore = tx.objectStore('configuration');
			for (const [id, value] of Object.entries(configuration)) {
				const entry: ConfigurationEntry | undefined = await promisify(configStore.get(id));
				if (!entry) {
					throw new BackendError(`Configuration not found: ${id}`);
				}
				configStore.put({ ...entry, value });
			}
		}
	);
}

export async function resetDatabase(): Promise<void> {
	await withTransaction([...STORE_NAMES], 'readwrite', async (tx) => {
		for (const storeName of STORE_NAMES) {
			tx.objectStore(storeName).clear();
		}
		await ensureConfigurationDefaults(tx.objectStore('configuration'));
	});
}

export async function resetSales(): Promise<void> {
	await withTransaction(['orders'], 'readwrite', (tx) => {
		tx.objectStore('orders').clear();
	});
}

export async function getDbPath(): Promise<string> {
	return `indexeddb://${DB_NAME}`;
}

/** Same names as the saves of the Tauri app: the saves modal previews them. */
function saveFileName(date: Date, label: string): string {
	const pad = (value: number) => String(value).padStart(2, '0');
	const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
	const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join('_');
	if (label === '') {
		return `pos_sum_${day}_${time}.db`;
	}
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(label)) {
		throw new BackendError(`Invalid save name: ${label}`);
	}
	return `pos_sum_${day}_${time}_${label}.db`;
}

export async function listDatabaseSaves(): Promise<string[]> {
	const names = await databaseNames();
	return names.filter((name) => name.startsWith('pos_sum') && name.endsWith('.db')).sort(compare);
}

export async function createDatabaseSave(label: string): Promise<string> {
	const fileName = saveFileName(new Date(), label);
	if (!(await copyDatabase(fileName))) {
		throw new BackendError('Failed to save database: output file already exists');
	}
	return fileName;
}

export async function restoreDatabaseSave(fileName: string): Promise<void> {
	if (!(await listDatabaseSaves()).includes(fileName)) {
		throw new BackendError(`Save not found: ${fileName}`);
	}
	if (!(await restoreDatabase(fileName))) {
		throw new BackendError('Invalid save: the file is corrupted or is not a PoS-Sum database');
	}
}

export async function getAppVersion(): Promise<AppVersion> {
	return { version: `v${version}`, os: 'browser', arch: 'static' };
}
