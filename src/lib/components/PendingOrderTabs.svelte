<script lang="ts">
	import type { PendingCart } from '#lib/cart/index.ts';
	import { cartTotal } from '#lib/cart/index.ts';
	import { formatPrice } from '#lib/utils/format.ts';
	import { t } from '#lib/i18n/index.ts';

	interface Props {
		orders: PendingCart[];
		activeId: string;
		onSelect: (id: string) => void;
	}

	let { orders, activeId, onSelect }: Props = $props();
</script>

<ul
	class="nav nav-tabs flex-nowrap overflow-x-auto px-2 pt-2"
	role="tablist"
	aria-label={$t('order.pendingOrders')}
>
	{#each orders as order, index (order.id)}
		<li class="nav-item" role="presentation">
			<button
				type="button"
				class="nav-link text-nowrap"
				class:active={order.id === activeId}
				role="tab"
				aria-selected={order.id === activeId}
				data-testid="pending-order-tab"
				onclick={() => onSelect(order.id)}
			>
				{$t('order.pendingOrderTab', { number: String(index + 1) })}
				<small class="text-body-secondary">· {formatPrice(cartTotal(order.items))}</small>
			</button>
		</li>
	{/each}
</ul>
