<script lang="ts">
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
			['Écran du point de vente', 'Point de vente : sélectionnez les produits pour les ajouter à la commande en cours.'],
			['Tableau de bord', "Tableau de bord : chiffre d'affaires, transactions et ventes par produit."],
			["Facture d'une commande", 'Commandes : consultation, modification et impression des factures.'],
			["Modification d'un produit", 'Produits : prix, prix fixe ou libre, catégorie et disponibilité.'],
			['Liste des catégories', 'Catégories : classez les produits par couleur.'],
			['Configuration', 'Configuration : boutique, TVA, regroupement des catégories et langue.']
		]
	};

	const images = [pos, dashboard, orders, product, categories, configuration];
	const items = $derived(images.map((src, i) => ({ src, alt: captions[lang][i][0], caption: captions[lang][i][1] })));
</script>

<div class="screenshots">
	{#each items as item (item.src)}
		<figure>
			<a href={item.src}><img src={item.src} alt={item.alt} loading="lazy" /></a>
			<figcaption>{item.caption}</figcaption>
		</figure>
	{/each}
</div>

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
	img {
		width: 100%;
		border-radius: 8px;
		border: 1px solid rgba(128, 128, 128, 0.3);
	}
	figcaption {
		margin-top: 8px;
		font-size: 14px;
		opacity: 0.75;
	}
</style>
