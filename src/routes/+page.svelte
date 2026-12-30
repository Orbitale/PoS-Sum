<script lang="ts">
	import { onMount } from 'svelte';
	import { api_call } from '#lib/api.ts';
	import type {
		Product,
		Category,
		CartItem,
		OrderWithItems,
		PaymentMethod,
		PendingOrder
	} from '#lib/types.ts';
	import {
		addCustomProductToCart,
		addProductToCart,
		buildCreateOrderPayload,
		buildSavePendingOrderPayload,
		cartTotal,
		createSerialQueue,
		decreaseCartQuantity,
		increaseCartQuantity,
		newPendingCart,
		pendingCartFromOrder,
		redistributeOpenPricesToTotal,
		removePendingCart,
		setCartComment,
		setCartUnitPrice,
		type PendingCart
	} from '#lib/cart/index.ts';
	import ProductGrid from '#lib/components/ProductGrid.svelte';
	import OrderPanel from '#lib/components/OrderPanel.svelte';
	import CheckoutModal from '#lib/components/CheckoutModal.svelte';
	import CustomProductModal from '#lib/components/CustomProductModal.svelte';
	import { t } from '#lib/i18n/index.ts';

	let products = $state<Product[]>([]);
	let categories = $state<Category[]>([]);
	// Pending orders are kept in the database, so they survive a change of page or a restart.
	let orders = $state<PendingCart[]>([newPendingCart()]);
	let activeId = $state('');
	let isCheckoutOpen = $state(false);
	let isCustomProductOpen = $state(false);
	let isLoading = $state(true);
	let error = $state<string | null>(null);
	let syncError = $state<string | null>(null);

	let current = $derived(orders.find((order) => order.id === activeId) ?? orders[0]);
	let cart = $derived(current.items);
	let weight = $derived(current.weight);
	let total = $derived(cartTotal(cart));

	// Every write goes through this queue, so they reach the database in the order they were made.
	const enqueue = createSerialQueue();

	function write(task: () => Promise<unknown>) {
		enqueue(task).then(
			() => (syncError = null),
			(e) => (syncError = $t('sales.syncError', { error: String(e) }))
		);
	}

	onMount(async () => {
		try {
			const [loadedProducts, loadedCategories, pending] = await Promise.all([
				api_call<Product[]>('list_products'),
				api_call<Category[]>('list_categories'),
				api_call<PendingOrder[]>('list_pending_orders')
			]);
			products = loadedProducts;
			categories = loadedCategories;
			if (pending.length > 0) {
				orders = pending.map(pendingCartFromOrder);
			}
			activeId = orders[0].id;
		} catch (e) {
			error = $t('sales.loadError', { error: String(e) });
		} finally {
			isLoading = false;
		}
	});

	/** Applies a change to the current order, and saves it: the database is only written then. */
	function updateCurrent(changes: Partial<Omit<PendingCart, 'id'>>) {
		const updated = { ...current, ...changes };
		if (updated.items.length === 0) {
			updated.weight = '';
		}
		orders = orders.map((order) => (order.id === updated.id ? updated : order));
		const payload = buildSavePendingOrderPayload(updated);
		write(() => api_call('save_pending_order', { payload }));
	}

	/** Removes an order from the tabs; `deleteIt` also removes it from the database. */
	function closeOrder(id: string, deleteIt: boolean) {
		const next = removePendingCart(orders, id);
		orders = next.carts;
		activeId = next.activeId;
		if (deleteIt) {
			write(() => api_call('delete_pending_order', { orderId: id }));
		}
	}

	function newOrder() {
		const order = newPendingCart();
		orders = [...orders, order];
		activeId = order.id;
	}

	function addToCart(product: Product) {
		updateCurrent({ items: addProductToCart(cart, product) });
	}

	function addCustomProduct(data: { name: string; priceCents: number; vat?: number }) {
		updateCurrent({
			items: addCustomProductToCart(cart, data.name, data.priceCents, data.vat ?? 0)
		});
		isCustomProductOpen = false;
	}

	function increaseQuantity(productId: string) {
		updateCurrent({ items: increaseCartQuantity(cart, productId) });
	}

	function decreaseQuantity(productId: string) {
		updateCurrent({ items: decreaseCartQuantity(cart, productId) });
	}

	function clearCart() {
		closeOrder(current.id, true);
	}

	function setUnitPrice(productId: string, unitPrice: number) {
		updateCurrent({ items: setCartUnitPrice(cart, productId, unitPrice) });
	}

	function setComment(productId: string, comment: string) {
		updateCurrent({ items: setCartComment(cart, productId, comment) });
	}

	function setOrderTotal(desiredTotalCents: number) {
		updateCurrent({ items: redistributeOpenPricesToTotal(cart, desiredTotalCents) });
	}

	function setWeight(value: string) {
		updateCurrent({ weight: value });
	}

	async function submitOrder(paymentMethod: PaymentMethod, customerDetails: string) {
		const orderId = current.id;
		const payload = {
			...buildCreateOrderPayload(cart, paymentMethod, weight, customerDetails),
			// The checkout removes the pending order in the same transaction.
			pending_order_id: orderId
		};

		try {
			// Queued after the pending saves of this order, so none of them can bring it back.
			await enqueue(() => api_call<OrderWithItems>('create_order', { payload }));
			closeOrder(orderId, false);
			isCheckoutOpen = false;
		} catch (e) {
			error = $t('sales.orderError', { error: String(e) });
			isCheckoutOpen = false;
		}
	}
</script>

<div class="d-flex flex-column flex-md-row h-100">
	{#if isLoading}
		<div class="d-flex align-items-center justify-content-center text-muted fs-5 flex-grow-1">
			{$t('sales.loading')}
		</div>
	{:else if error}
		<div class="d-flex align-items-center justify-content-center text-danger fs-5 flex-grow-1">
			{error}
		</div>
	{:else}
		<main class="flex-grow-1 overflow-auto">
			{#if syncError}
				<div class="alert alert-warning m-2" role="alert">{syncError}</div>
			{/if}
			<ProductGrid
				{products}
				{categories}
				onProductClick={addToCart}
				onCreateCustomProduct={() => (isCustomProductOpen = true)}
			/>
		</main>
		<OrderPanel
			items={cart}
			{weight}
			onWeightChange={setWeight}
			onIncrease={increaseQuantity}
			onDecrease={decreaseQuantity}
			onUnitPriceChange={setUnitPrice}
			onCommentChange={setComment}
			onTotalChange={setOrderTotal}
			onCheckout={() => (isCheckoutOpen = true)}
			onClear={clearCart}
			pendingOrders={orders}
			activeOrderId={current.id}
			onSelectOrder={(id) => (activeId = id)}
			onNewOrder={newOrder}
		/>
	{/if}
</div>

{#if isCheckoutOpen}
	<CheckoutModal
		items={cart}
		{total}
		onConfirm={submitOrder}
		onCancel={() => (isCheckoutOpen = false)}
	/>
{/if}

{#if isCustomProductOpen}
	<CustomProductModal onConfirm={addCustomProduct} onCancel={() => (isCustomProductOpen = false)} />
{/if}
