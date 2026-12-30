---
title: Télécharger PoS-Sum
sidebar: false
---

<script>
  import Downloads from '#lib/Downloads.svelte'
</script>

PoS-Sum est libre et gratuit. Choisissez votre système ci-dessous : la page le sélectionne pour vous lorsqu'elle peut le détecter.

<Downloads lang="fr" />

## Quel fichier choisir ?

- **Windows** (x64) : le fichier `.exe` est un exécutable autonome : rien à installer ni désinstaller, il suffit de le lancer. L'installateur `.msi` installe l'application sur votre système (raccourci dans le menu Démarrer, désinstallation), et est aussi utile pour les déploiements gérés.
- **Linux** (x64 ou ARM) : l'AppImage fonctionne sur la plupart des distributions. L'exécutable autonome est un fichier unique, sans bibliothèques embarquées.
- **macOS** : ouvrez l'image disque `.dmg` et faites glisser PoS-Sum dans votre dossier Applications. Elle fonctionne sur les Mac Apple Silicon comme Intel.
- **Android** : téléchargez le fichier `.apk` sur votre appareil et ouvrez-le pour installer l'application.

Chaque lien pointe toujours vers la dernière version.

## Vérifier un téléchargement

Chaque fichier d'une version est attesté par GitHub : l'attestation prouve que le fichier a été construit par le workflow de publication officiel du [dépôt PoS-Sum](https://github.com/Orbitale/PoS-Sum), à partir de son code source, et qu'il n'a pas été modifié depuis. Pour le vérifier, installez la [CLI GitHub](https://cli.github.com/), connectez-vous avec `gh auth login`, puis lancez :

```bash
gh attestation verify PoS-Sum_windows_x64.exe --repo Orbitale/PoS-Sum
```

Remplacez `PoS-Sum_windows_x64.exe` par le nom du fichier que vous avez téléchargé.

## Politique de signature du code

Les fichiers Windows seront signés avec un certificat de la SignPath Foundation, pour que Windows ne les bloque pas. D'ici là, Windows peut afficher un avertissement ou les bloquer (contrôle intelligent des applications). Voir la [politique de signature du code (code signing policy)](/fr/code-signing/).
