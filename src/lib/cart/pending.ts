import type { CartItem, PendingOrder, SavePendingOrderPayload } from '#lib/types.ts';
import { parseOptionalFloat } from '#lib/money/index.ts';

/** An order being taken on the sales screen, as the screen edits it. */
export interface PendingCart {
	id: string;
	items: CartItem[];
	/** As typed in the weight field. */
	weight: string;
}

export function newPendingCart(): PendingCart {
	return { id: crypto.randomUUID(), items: [], weight: '' };
}

export function pendingCartFromOrder(order: PendingOrder): PendingCart {
	return {
		id: order.id,
		items: order.items.map((item) => ({
			product: {
				id: item.product_id,
				name: item.product_name,
				price: item.unit_price,
				category_id: item.category_id,
				available: true,
				fixed_price: item.fixed_price,
				vat: item.vat
			},
			quantity: item.quantity,
			unitPrice: item.unit_price,
			comment: item.comment
		})),
		weight: order.weight === null ? '' : String(order.weight)
	};
}

export function buildSavePendingOrderPayload(cart: PendingCart): SavePendingOrderPayload {
	return {
		id: cart.id,
		items: cart.items.map((item) => ({
			product_id: item.product.id,
			product_name: item.product.name,
			category_id: item.product.category_id,
			fixed_price: item.product.fixed_price,
			unit_price: item.unitPrice,
			quantity: item.quantity,
			comment: item.comment,
			vat: item.product.vat ?? 0
		})),
		weight: parseOptionalFloat(cart.weight)
	};
}

/**
 * Removes the cart `id`, and tells which one to show next: the one that took its place, or the
 * previous one when it was the last. A new empty cart replaces the last one removed.
 */
export function removePendingCart(
	carts: PendingCart[],
	id: string
): { carts: PendingCart[]; activeId: string } {
	const index = carts.findIndex((cart) => cart.id === id);
	const remaining = carts.filter((cart) => cart.id !== id);
	if (remaining.length === 0) {
		const fresh = newPendingCart();
		return { carts: [fresh], activeId: fresh.id };
	}
	const next = remaining[Math.min(Math.max(index, 0), remaining.length - 1)];
	return { carts: remaining, activeId: next.id };
}

/**
 * Runs tasks one after the other, in the order they were queued, so that the saves of an order
 * reach the database in the order they were made. A failed task doesn't stop the next ones.
 */
export function createSerialQueue(): <T>(task: () => Promise<T>) => Promise<T> {
	let last: Promise<unknown> = Promise.resolve();
	return (task) => {
		const run = last.then(task, task);
		last = run.catch(() => undefined);
		return run;
	};
}
