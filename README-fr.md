# PoS-Sum, caisse enregistreuse légère et hors-ligne

🇬🇧 [Read in English](README.md)

Compatible avec Android, Windows et Linux.

Développé avec Tauri et Svelte.

## Hors-ligne, et no tracking

PoS-Sum n'a jamais besoin d'internet : toutes vos données (produits, commandes, configuration) restent sur votre appareil.

Quand internet est disponible, l'application s'en sert uniquement pour vérifier si une nouvelle version existe, et afficher son journal des modifications. Rien d'autre.

**No tracking :** pas de compte, pas de statistiques, pas de publicité. L'application ne transmet aucune information sur vous, votre boutique ou vos ventes, à qui que ce soit. La vérification des mises à jour est une simple requête anonyme pour lire la dernière version sur GitHub, qui, comme n'importe quel site web, voit seulement l'adresse IP d'où vient la requête.

## Captures d'écran

| Fonctionnalité                                                                                                        | Capture d'écran                                              | -   | Fonctionnalité                                                                                                                                                                                | Capture d'écran                                                  |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Point de vente**<br>Sélectionnez sur les produits pour les ajouter à la commande en cours, puis encaissez.          | ![Écran du point de vente](docs/screenshot_pos.png)          | -   | **Produits**<br>Gérez les produits : prix, prix fixe ou libre, catégorie et disponibilité.                                                                                                    | ![Modification d'un produit](docs/screenshot_product_update.png) | -   |
| **Tableau de bord**<br>Chiffre d'affaires total, nombre de transactions et ventes par produit, avec export CSV.       | ![Tableau de bord](docs/screenshot_dashboard.png)            | -   | **Catégories**<br>Classez les produits dans des catégories identifiées par une couleur.                                                                                                       | ![Liste des catégories](docs/screenshot_categories_list.png)     | -   |
| **Commandes et factures**<br>Consultez les commandes passées, modifiez-les et imprimez la facture de chacune d'elles. | ![Facture d'une commande](docs/screenshot_order_summary.png) | -   | **Configuration**<br>Nom et adresse de la boutique, fonctionnalités optionnelles (champ « poids », produits personnalisés, TVA), regroupement des catégories sur l'écran de vente, et langue. | ![Configuration](docs/screenshot_configuration.png)              | -   |

## Installation (développement local)

Prérequis :

- Node.js version 22 ou supérieure
- PNPM version 10 ou supérieure
- Rust et Cargo, version 1.93 ou supérieure

Pour installer :

- Vérifiez que vous disposez des prérequis nécessaires pour Tauri : https://tauri.app/start/prerequisites/
- Lancez la commande `pnpm install`
- Lancez la commande `pnpm tauri dev` pour commencer à travailler sur le projet (en mode "Application de bureau")

### Mobile en local

Pour tester l'application en mode "Application mobile", vous aurez besoin d'installer [Android Studio](https://developer.android.com/studio), le NDK, et de vous assurer que les prérequis sus-mentionnés sont bien remplis.

Ensuite, vous pouvez lancer l'émulateur Android pour tester l'application en local via la commande `pnpm tauri android dev`.

Il est possible que le mode `dev` ne fonctionne pas car `localhost` n'est pas accessible, dans ce cas vous pouvez lancer l'émulation en mode "prod" avec la commande `pnpm tauri android run`. Le seul inconvénient de cette méthode est que vous devrez stopper et relancer la commande à chaque modification du projet (back ou front).

## Compilation pour la production

Lancez la commande `pnpm tauri build` pour compiler le projet pour la production.

- L'application sous forme de simple exécutable se trouve dans le fichier `src-tauri/target/release/pos_sum` (ou `pos_sum.exe` sous Windows)
- Plusieurs installateurs pour votre plateforme se trouvent dans le répertoire `src-tauri/target/release/bundle/`.

## Politique de signature du code (code signing policy)

La signature du code sera offerte par [SignPath.io](https://about.signpath.io/), avec un certificat de la [SignPath Foundation](https://signpath.org/). Ce n'est pas encore en place : les fichiers Windows sont encore publiés sans signature.

Les fichiers Windows de chaque version seront signés par le workflow `.github/workflows/release.yaml`, après une approbation manuelle sur SignPath. Ce qui sera signé est décrit dans `.signpath/artifact-configuration.xml`. Voir la [politique de signature du code](https://pos-sum.app/fr/code-signing/) complète.

## Site web

Le site web du projet se trouve dans le répertoire `website/`. Il est généré avec [Sveltepress](https://sveltepress.site) à partir de fichiers Markdown, en anglais (`website/src/routes/**/+page.md`) et en français (`website/src/routes/fr/**/+page.md`).

- Lancez `pnpm --filter pos_sum_website dev` pour travailler dessus en local.
- Lancez `pnpm --filter pos_sum_website build` pour le compiler dans `website/dist/`.

Il est déployé sur GitHub Pages par le workflow `.github/workflows/website.yaml` lorsque `website/` ou `docs/` changent sur `main`.
