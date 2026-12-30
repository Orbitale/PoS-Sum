---
title: Politique de confidentialité
sidebar: false
---

_Dernière mise à jour : 2026-12-10_

Cette politique de confidentialité s'applique à l'application PoS-Sum, sur toutes les plateformes où elle est distribuée (Android, y compris Google Play, Windows, Linux et macOS), ainsi qu'à ce site web.

## En bref

PoS-Sum ne collecte **aucune donnée personnelle**. Pas de compte, pas de statistiques, pas de publicité, pas de pistage. Les développeurs de PoS-Sum ne reçoivent jamais aucune information sur vous, votre boutique ou vos ventes.

PoS-Sum est un logiciel libre et open source, sous [licence GNU AGPL v3](https://github.com/Orbitale/PoS-Sum/blob/main/LICENSE). Il est fourni **sans aucune garantie**, mais tout son [code source](https://github.com/Orbitale/PoS-Sum) est public : chacun peut l'auditer, de la façon qu'il souhaite, pour vérifier ce qu'il fait et s'assurer qu'il ne contient aucune faille de sécurité.

## Données enregistrées par l'application

Tout ce que vous saisissez dans PoS-Sum (produits, catégories, commandes, coordonnées des clients inscrites sur les factures, configuration de la boutique) est enregistré **uniquement sur votre appareil**, dans le stockage privé de l'application. Ces données ne sont jamais envoyées nulle part.

Elles ne sortent de l'application que lorsque vous le décidez vous-même, par exemple quand vous exportez un fichier CSV ou enregistrez une sauvegarde de la base de données : le fichier est alors écrit à l'endroit que vous choisissez, et vous décidez de ce qu'il en advient.

Sur Android, les données sont exclues des sauvegardes Google et des transferts vers un nouvel appareil, et désinstaller l'application les supprime de votre appareil.

Sur Windows, Linux et macOS, les données sont conservées dans votre dossier personnel, dans un répertoire géré par votre système d'exploitation, et elles **ne sont pas supprimées lors de la désinstallation de l'application** : vous retrouvez ainsi vos produits et vos ventes si vous la réinstallez. Vous pouvez supprimer ce répertoire vous-même à tout moment, ou vérifier qu'il a bien disparu, même après la désinstallation. Il contient la base de données (`pos_sum.db`), ses sauvegardes, et les préférences d'affichage de l'application (langue, affichage des catégories) :

- **Windows** :
  - `%APPDATA%\com.orbitale.pos-sum` (en général `C:\Users\<votre nom>\AppData\Roaming\com.orbitale.pos-sum`)
  - `%LOCALAPPDATA%\com.orbitale.pos-sum` (en général `C:\Users\<votre nom>\AppData\Local\com.orbitale.pos-sum`)
- **Linux** : `~/.local/share/com.orbitale.pos-sum` (ou `$XDG_DATA_HOME/com.orbitale.pos-sum` si cette variable est définie)
- **macOS** :
  - `~/Library/Application Support/com.orbitale.pos-sum`
  - `~/Library/WebKit/com.orbitale.pos-sum`
  - `~/Library/Caches/com.orbitale.pos-sum`

Sur toutes les plateformes, vous pouvez aussi supprimer les données à tout moment depuis l'écran de configuration de l'application.

## Accès à internet

PoS-Sum fonctionne entièrement hors-ligne. Quand internet est disponible, l'application s'en sert uniquement pour vérifier si une nouvelle version existe :

- elle demande à GitHub le numéro de la dernière version de PoS-Sum (`api.github.com`),
- et, si une version plus récente existe, elle télécharge le journal des modifications de cette version (depuis GitHub également).

Ces requêtes ne contiennent aucune information sur vous, votre boutique ou vos ventes. Comme n'importe quel site web, GitHub voit l'adresse IP d'où vient la requête : voir la [déclaration de confidentialité de GitHub](https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement).

Sur Android, la permission « Internet » sert uniquement à cette vérification.

## Permissions

- **Internet** : uniquement pour vérifier l'existence de nouvelles versions, comme décrit ci-dessus.

L'application ne demande aucune autre permission : ni localisation, ni contacts, ni caméra, ni micro, ni identifiants du téléphone.

## Ce site web

Ce site est hébergé par GitHub Pages. Il n'utilise ni cookies, ni statistiques, ni pistage. La seule chose qu'il enregistre dans votre navigateur est la langue que vous avez choisie, pour l'afficher à votre prochaine visite. GitHub, en tant qu'hébergeur, peut enregistrer des données techniques comme les adresses IP : voir la [déclaration de confidentialité de GitHub](https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement).

## Enfants

PoS-Sum est un outil de caisse destiné aux boutiques et associations, et ne s'adresse pas aux enfants. Il ne collecte aucune donnée, que ce soit auprès d'enfants ou de qui que ce soit.

## Modifications de cette politique

Si cette politique change, la nouvelle version sera publiée sur cette page, avec une nouvelle date de mise à jour. L'historique de ses modifications est public dans le [dépôt du code source](https://github.com/Orbitale/PoS-Sum).

## Contact

Pour toute question sur cette politique, ouvrez un ticket sur le [dépôt de PoS-Sum](https://github.com/Orbitale/PoS-Sum/issues).
