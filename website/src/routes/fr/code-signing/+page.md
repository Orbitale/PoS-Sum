---
title: Politique de signature du code (Code signing policy)
sidebar: false
---

La signature du code sera offerte par [SignPath.io](https://about.signpath.io/), avec un certificat de la [SignPath Foundation](https://signpath.org/).

**Ce n'est pas encore en place** : les fichiers Windows sont encore publiés sans signature. Cette page décrit comment ils seront signés.

## Ce qui sera signé

Les fichiers Windows de chaque version seront signés : l'exécutable autonome (`PoS-Sum_windows_x64.exe`) et l'installeur (`PoS-Sum_windows_x64.msi`), y compris l'application qu'il installe. La signature montrera que le fichier vient du projet PoS-Sum et qu'il n'a pas été modifié depuis sa signature, et permettra à Windows (contrôle intelligent des applications, SmartScreen) de l'exécuter sans le bloquer.

Seuls les fichiers construits à partir du [code source de PoS-Sum](https://github.com/Orbitale/PoS-Sum) seront signés. Ils seront construits par le workflow de publication officiel, sur les serveurs de GitHub, et chaque demande de signature sera approuvée à la main par un membre de l'équipe ci-dessous. Les fichiers construits ailleurs ne seront jamais signés.

## Rôles de l'équipe

- Contributeurs et relecteurs : [membres de l'organisation Orbitale](https://github.com/orgs/Orbitale/people)
- Approbateurs : [Pierstoval](https://github.com/Pierstoval)

## Confidentialité

PoS-Sum n'envoie à personne aucune information sur vous, votre commerce ou vos ventes. Son seul accès au réseau est la vérification des nouvelles versions, qui demande à GitHub la dernière version de PoS-Sum. Voir la [politique de confidentialité](/fr/privacy/) pour le détail.

## Vérifier une signature

Une fois les fichiers signés, vous pourrez vérifier une signature sous Windows : faites un clic droit sur le fichier téléchargé, ouvrez **Propriétés**, puis l'onglet **Signatures numériques** : le signataire doit être **SignPath Foundation**. Dès aujourd'hui, chaque fichier d'une version, sur toutes les plateformes, peut aussi être vérifié par son [attestation GitHub](/fr/download/#Vérifier-un-téléchargement).
