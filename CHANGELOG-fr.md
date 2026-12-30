# v1.2.1 (2026-12-30)

- Point de vente : la commande en cours est désormais enregistrée au fur et à mesure, et elle est conservée quand vous changez de page ou redémarrez l'application
- Point de vente : plusieurs commandes peuvent être en attente en même temps : "Nouvelle commande" en commence une autre en gardant celle en cours, et des onglets au-dessus de la commande en cours permettent de passer de l'une à l'autre. "Effacer" ferme la commande, et l'encaissement la retire des onglets
- Sécurité : l'application applique désormais une politique de sécurité du contenu (CSP) stricte : elle n'exécute que son propre code, et ne contacte que GitHub, pour la vérification des mises à jour
- Exports CSV : une cellule qu'un tableur exécuterait comme une formule (commençant par `=`, `+`, `-` ou `@`) est désormais précédée de `'`, pour qu'ouvrir un export ne puisse plus exécuter une formule cachée dans un nom de produit
- Sauvegardes : une sauvegarde n'est désormais restaurée que si sa structure est exactement celle d'une base PoS-Sum, pour qu'un fichier reçu de quelqu'un d'autre ne puisse pas contenir de déclencheurs qui modifieraient les ventes suivantes
- Android / Play Store : les ventes et les coordonnées des clients restent désormais sur l'appareil : elles ne sont plus incluses dans les sauvegardes Google, ni transférées vers un nouvel appareil
- Android : les fichiers partagés avec d'autres applications sont limités au dossier des photos prises avec l'appareil
- Site web : nouvelle page de politique de signature du code, nécessaire pour faire signer les fichiers Windows par la SignPath Foundation dans une prochaine version

# v1.2.0 (2026-12-30)

- Android : l'application est prête à être publiée sur Google Play. Les versions de production produisent désormais aussi un Android App Bundle (`.aab`), exigé par Google Play
- Vérification des mises à jour : le bouton de téléchargement ouvre désormais le Google Play Store quand l'application a été installée depuis celui-ci, et le site web sinon
- Android : l'application s'appelle désormais "PoS-Sum" sur l'écran d'accueil (au lieu de "pos_sum")
- Ne prend plus en charge Android TV
- Android : désactivation de l'inspection avec les outils de debug dans les versions de production (toujours disponible en activant le mode debug pendant le développement)
- Android : les versions de production peuvent être compilées sans clé de signature (elles ne sont alors pas signées), et les versions de debug n'en ont plus besoin
- Site web : nouvelle page de politique de confidentialité

# v1.1.2 (2026-12-09)

- Ajout d'une vérification des mises à jour dans la configuration : quand une nouvelle version est disponible sur GitHub, elle affiche la liste des changements depuis la version installée, avec un bouton pour la télécharger. Sur Android, l'application demande désormais l'accès à internet, uniquement pour cette vérification.

# v1.1.1 (2026-12-08)

- Le fichier `.exe` pour Windows est désormais un exécutable autonome, qui se lance sans installation (c'était auparavant un second installateur). L'installateur `.msi` reste disponible pour installer l'application
- Chaque fichier des versions est désormais attesté par GitHub : n'importe qui peut vérifier qu'il a été construit par le workflow de publication officiel du dépôt PoS-Sum, avec `gh attestation verify <fichier> --repo Orbitale/PoS-Sum`
- Site web : suppression de la barre de recherche, explication pour vérifier un téléchargement, et petites améliorations de la page de téléchargement
- Site web : les captures d'écran de la page d'accueil peuvent être affichées en grand sans quitter la page (fermeture avec le bouton "précédent" du navigateur, la touche Échap ou un clic en dehors de l'image)
- Site web : la page d'accueil redirige vers la version française lors d'une première visite avec un navigateur en français, et retient la langue choisie avec le sélecteur de langue
- Site web : nouvelle couleur d'accent animée pour les liens, les boutons et la page d'accueil, l'arrière-plan de la page d'accueil occupe désormais toute la largeur, la barre de navigation complète s'affiche dès 700 pixels de large au lieu de 1440, et le passage entre modes sombre et clair est instantané

# v1.1.0 (2026-12-08)

- Refonte de la page de configuration, désormais divisée en sections "Entreprise / Boutique" et "Application", et ajout des coordonnées/adresse de l'entreprise
- Ajout de la prise en charge optionnelle de la TVA : taux de TVA sur les produits et les produits personnalisés, et montants de TVA sur les commandes et les factures
- Ajout d'un système de facturation simple : impression d'une facture (en PDF, ou avec une imprimante accessible au système) pour n'importe quelle commande, avec les coordonnées du client en option
- Ajout du détail des commandes et de la modification des commandes
- Le chargement d'un exemple de boutique peut mettre à jour certaines valeurs de configuration (par exemple la prise en charge de la TVA), en plus de remplacer tous les produits et catégories
- Les fichiers des versions ont désormais des noms fixes, pour que les liens de téléchargement pointent toujours vers la dernière version. Linux est désormais disponible en amd64 et arm64 (AppImage et exécutable), macOS sous forme d'une image disque universelle unique, et les paquets .deb/.rpm ne sont plus fournis
- Nouveau site web en anglais et en français, avec des captures d'écran, les téléchargements pour chaque système, et ce journal des modifications
- Mise à jour des bibliothèques et dépendances, et migration vers Vitest 5

# v1.0.7 (2026-11-24)

- Ajout d'un système de sauvegardes/backups de la base de données dans la configuration : sauvegarde de la base actuelle avec un nom optionnel, et restauration d'une sauvegarde, avec en option une sauvegarde préalable de l'état actuel
- Les versions ne sont plus marquées comme préversions (on sort de la phase "prototype")
- Ajout d'un backend navigateur basé sur IndexedDB (sauvegardes de la base comprises) pour faciliter de futurs tests E2E, et une éventuelle version "en ligne".

# v1.0.6 (2026-11-23)

- Utilisation du pavé numérique de l'application dans davantage de formulaires : produits, catégories, produits personnalisés, prix et commentaires
- Légère amélioration de la fenêtre d'encaissement
- Ajout de libellés accessibles aux boutons de quantité
- Ajout de tests automatisés, exécutés en intégration continue

# v1.0.5 (2026-11-22)

- Corrections du processus de release

# v1.0.4 (2026-11-22)

- Mise à jour des bibliothèques et dépendances
- Refonte de l'affichage de la commande en cours sur la page "Ventes" pour plus de cohérence : la liste en "blocs" devient un vrai "tableau" aux proportions plus adaptées, les boutons sont légèrement réorganisés, et la taille est mieux ajustée en mode vertical.
- Ajout d'un pavé numérique/clavier personnalisé pour ne plus utiliser le pavé numérique natif lors des paiements en espèces : le pavé natif est lent à charger et masque d'autres boutons car son affichage varie d'un appareil à l'autre, un pavé "virtuel" intégré directement à l'application est donc plus simple à gérer
- Correction des types importés depuis Bootstrap
- La page "Ventes" est renommée "Point de vente"
- Ajout du chèque comme moyen de paiement
- Ajout des prix recommandés/libres : le prix d'un produit peut être modifié à chaque commande, et le prix unitaire ou le total de la commande peuvent être modifiés à l'encaissement
- Ajout de commentaires sur les lignes de commande
- Ajout de produits personnalisés optionnels, créés à la volée depuis le point de vente
- Ajout d'un champ "poids" optionnel (en kg) sur les commandes, également exporté en CSV
- Ajout du nom de la boutique, affiché dans la barre de navigation, et d'un réglage de thème clair/sombre
- Ajout d'exemples de boutique (snack/bar, boutique de vêtements) qui peuvent remplacer les produits et catégories depuis la page de configuration

# v1.0.3 (2026-04-03)

- Correction des formulaires de produits et de catégories qui conservaient les valeurs de l'élément modifié précédemment
- Correction de l'affichage du nom et de la description de l'application

# v1.0.2 (2026-04-03)

- Légère mise à jour de la page "Ventes" pour mieux distinguer les catégories regroupées des produits seuls
- Les produits peuvent désormais avoir un prix nul ou négatif
- Correction d'un problème sur Android où l'application apparaissait sous les boutons principaux et la barre de notifications
- Correction d'un problème où le voile sombre ne disparaissait pas à la fermeture du menu ou à l'ouverture d'une page depuis le menu
- Correction de l'intégration JavaScript et CSS
- Désactivation de la permission "accès à internet" : cette application peut fonctionner hors-ligne sans problème 👍
- Mise à jour des bibliothèques et dépendances
- Mise à jour des données par défaut

# v1.0.1 (2026-03-18)

- Corrections du processus de release

# v1.0.0 (2026-03-18)

Première version 🚀
