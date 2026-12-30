import { describe, expect, it } from 'vitest';
import type { PendingOrder } from '#lib/types.ts';
import { CUSTOM_PRODUCT_CATEGORY_ID } from '#lib/catalog/index.ts';
import {
	buildSavePendingOrderPayload,
	createSerialQueue,
	newPendingCart,
	pendingCartFromOrder,
	removePendingCart,
	type PendingCart
} from './pending.ts';

const order: PendingOrder = {
	id: 'order-1',
	created_at: '2026-12-30T10:00:00Z',
	weight: 1.25,
	items: [
		{
			product_id: 'coffee',
			product_name: 'Coffee',
			category_id: 'drinks',
			fixed_price: false,
			unit_price: 180,
			quantity: 2,
			comment: 'no sugar',
			vat: 5.5
		},
		{
			product_id: 'custom-1',
			product_name: 'Gift',
			category_id: CUSTOM_PRODUCT_CATEGORY_ID,
			fixed_price: true,
			unit_price: 500,
			quantity: 1,
			comment: '',
			vat: 0
		}
	]
};

function cart(id: string): PendingCart {
	return { id, items: [], weight: '' };
}

describe('pending carts', () => {
	it('starts new carts empty, with their own id', () => {
		const first = newPendingCart();
		expect(first).toEqual({ id: expect.any(String), items: [], weight: '' });
		expect(newPendingCart().id).not.toBe(first.id);
	});

	it('rebuilds the cart of a pending order', () => {
		const rebuilt = pendingCartFromOrder(order);
		expect(rebuilt.id).toBe('order-1');
		expect(rebuilt.weight).toBe('1.25');
		expect(rebuilt.items).toEqual([
			{
				product: {
					id: 'coffee',
					name: 'Coffee',
					price: 180,
					category_id: 'drinks',
					available: true,
					fixed_price: false,
					vat: 5.5
				},
				quantity: 2,
				unitPrice: 180,
				comment: 'no sugar'
			},
			{
				product: {
					id: 'custom-1',
					name: 'Gift',
					price: 500,
					category_id: CUSTOM_PRODUCT_CATEGORY_ID,
					available: true,
					fixed_price: true,
					vat: 0
				},
				quantity: 1,
				unitPrice: 500,
				comment: ''
			}
		]);
		expect(pendingCartFromOrder({ ...order, weight: null }).weight).toBe('');
	});

	it('saves a cart as the pending order it was rebuilt from', () => {
		const { created_at: _, ...saved } = order;
		expect(buildSavePendingOrderPayload(pendingCartFromOrder(order))).toEqual(saved);
		expect(buildSavePendingOrderPayload({ ...cart('empty'), weight: ' ' })).toEqual({
			id: 'empty',
			items: [],
			weight: null
		});
	});

	it('shows the next cart when one is removed, or the previous one for the last', () => {
		const carts = [cart('a'), cart('b'), cart('c')];
		expect(removePendingCart(carts, 'b')).toEqual({ carts: [cart('a'), cart('c')], activeId: 'c' });
		expect(removePendingCart(carts, 'c')).toEqual({ carts: [cart('a'), cart('b')], activeId: 'b' });
		expect(removePendingCart(carts, 'a').activeId).toBe('b');
	});

	it('replaces the last cart removed with a new empty one', () => {
		const { carts, activeId } = removePendingCart([cart('a')], 'a');
		expect(carts).toEqual([{ id: activeId, items: [], weight: '' }]);
		expect(activeId).not.toBe('a');
	});
});

describe('createSerialQueue', () => {
	it('runs tasks one after the other, in order, even after a failure', async () => {
		const queue = createSerialQueue();
		const events: string[] = [];
		const task =
			(name: string, fail = false) =>
			async () => {
				events.push(`start ${name}`);
				await new Promise((resolve) => setTimeout(resolve, 5));
				events.push(`end ${name}`);
				if (fail) {
					throw new Error(name);
				}
				return name;
			};

		const results = [queue(task('a')), queue(task('b', true)), queue(task('c'))];

		await expect(results[0]).resolves.toBe('a');
		await expect(results[1]).rejects.toThrow('b');
		await expect(results[2]).resolves.toBe('c');
		expect(events).toEqual(['start a', 'end a', 'start b', 'end b', 'start c', 'end c']);
	});
});
