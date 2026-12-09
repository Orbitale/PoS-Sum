<script lang="ts">
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import pos from '../../../docs/screenshot_pos.png';
	import dashboard from '../../../docs/screenshot_dashboard.png';
	import orders from '../../../docs/screenshot_order_summary.png';
	import product from '../../../docs/screenshot_product_update.png';
	import categories from '../../../docs/screenshot_categories_list.png';
	import configuration from '../../../docs/screenshot_configuration.png';

	let { lang = 'en' }: { lang?: 'en' | 'fr' } = $props();

	const captions = {
		en: [
			['Point of sale screen', 'Point of sale: tap products to add them to the current order.'],
			['Dashboard', 'Dashboard: revenue, transactions and sales per product.'],
			['Order invoice', 'Orders: browse, edit and print invoices.'],
			['Product edition', 'Products: price, fixed or free price, category and availability.'],
			['Categories list', 'Categories: organize products by color.'],
			['Configuration', 'Configuration: shop details, VAT, category grouping and language.']
		],
		fr: [
			[
				'Écran du point de vente',
				'Point de vente : sélectionnez les produits pour les ajouter à la commande en cours.'
			],
			[
				'Tableau de bord',
				"Tableau de bord : chiffre d'affaires, transactions et ventes par produit."
			],
			[
				"Facture d'une commande",
				'Commandes : consultation, modification et impression des factures.'
			],
			[
				"Modification d'un produit",
				'Produits : prix, prix fixe ou libre, catégorie et disponibilité.'
			],
			['Liste des catégories', 'Catégories : classez les produits par couleur.'],
			['Configuration', 'Configuration : boutique, TVA, regroupement des catégories et langue.']
		]
	};

	const closeLabel = { en: 'Close', fr: 'Fermer' };

	const images = [pos, dashboard, orders, product, categories, configuration];
	const items = $derived(
		images.map((src, i) => ({ src, alt: captions[lang][i][0], caption: captions[lang][i][1] }))
	);

	/*
	 * The displayed screenshot is stored in the history state (SvelteKit "shallow routing"): opening one adds
	 * a history entry without leaving the page, so the browser's "back" button closes it.
	 * Every other way of closing it (Escape, click outside the image, close button) goes back in history too,
	 * so that the history stays the same as before opening it.
	 */
	const current = $derived(
		page.state.screenshot === undefined ? null : (items[page.state.screenshot] ?? null)
	);

	let dialog: HTMLDialogElement;

	$effect(() => {
		if (current && !dialog.open) dialog.showModal();
		else if (!current && dialog.open) dialog.close();
	});

	function open(event: MouseEvent, index: number) {
		// Keep the browser's behavior for ctrl/cmd/shift/middle clicks (open the image in a new tab or window).
		if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
			return;
		event.preventDefault();
		pushState('', { screenshot: index });
	}

	function close() {
		if (page.state.screenshot !== undefined) history.back();
	}

	function onCancel(event: Event) {
		// Escape key: let the history drive the closing, like the other ways of closing it.
		event.preventDefault();
		close();
	}

	function onDialogClick(event: MouseEvent) {
		// The dialog fills the viewport: a click on it, and not on the image or its caption, is a click outside.
		if (event.target === dialog) close();
	}
</script>

<div class="screenshots">
	{#each items as item, i (item.src)}
		<figure>
			<a href={item.src} onclick={(event) => open(event, i)}>
				<img src={item.src} alt={item.alt} loading="lazy" />
			</a>
			<figcaption>{item.caption}</figcaption>
		</figure>
	{/each}
</div>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Escape is handled by the "cancel" event) -->
<dialog
	bind:this={dialog}
	class="lightbox"
	aria-label={current?.alt}
	oncancel={onCancel}
	onclick={onDialogClick}
>
	{#if current}
		<button type="button" class="close" onclick={close} aria-label={closeLabel[lang]}>✕</button>
		<figure>
			<img src={current.src} alt={current.alt} />
			<figcaption>{current.caption}</figcaption>
		</figure>
	{/if}
</dialog>

<style>
	.screenshots {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 24px;
		margin-top: 16px;
	}
	figure {
		margin: 0;
	}
	.screenshots img {
		width: 100%;
		border-radius: 8px;
		border: 1px solid rgba(128, 128, 128, 0.3);
		cursor: zoom-in;
	}
	figcaption {
		margin-top: 8px;
		font-size: 14px;
		opacity: 0.75;
	}

	/* Full size view */
	.lightbox {
		/* Fills the viewport, so that a click anywhere around the image is a click on the dialog itself. */
		/* "inset" rather than 100vw, which would include the vertical scrollbar and overflow on the right. */
		inset: 0;
		width: auto;
		height: auto;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 48px 16px 16px;
		box-sizing: border-box;
		border: none;
		background: transparent;
		display: none;
		align-items: center;
		justify-content: center;
		cursor: zoom-out;
	}
	.lightbox[open] {
		display: flex;
	}
	.lightbox::backdrop {
		background: rgba(0, 0, 0, 0.85);
	}
	.lightbox figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: 100%;
		max-height: 100%;
		cursor: default;
	}
	.lightbox img {
		max-width: 100%;
		max-height: calc(100dvh - 120px);
		object-fit: contain;
		border-radius: 8px;
	}
	.lightbox figcaption {
		color: #fff;
		opacity: 0.9;
		text-align: center;
	}
	.close {
		position: absolute;
		top: 8px;
		right: 12px;
		width: 40px;
		height: 40px;
		border: none;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.15);
		color: #fff;
		font-size: 20px;
		cursor: pointer;
	}
	.close:hover {
		background: rgba(255, 255, 255, 0.3);
	}

	/* No page scrolling behind the full size view. */
	:global(html:has(.lightbox[open])) {
		overflow: hidden;
	}
</style>
