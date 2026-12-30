---
title: Download PoS-Sum
sidebar: false
---

<script>
  import Downloads from '#lib/Downloads.svelte'
</script>

PoS-Sum is free and open source. Pick your system below: the page selects it for you when it can detect it.

<Downloads lang="en" />

## Which file should I choose?

- **Windows** (x64): the `.exe` file is a standalone executable: nothing to install or uninstall, just run it. The `.msi` installer installs the app on your system (Start menu shortcut, uninstaller), and is also useful for managed installations.
- **Linux** (x64 or ARM): the AppImage runs on most distributions. The standalone executable is a single file with no bundled libraries.
- **macOS**: open the `.dmg` disk image and drag PoS-Sum to your Applications folder. It works on both Apple Silicon and Intel Macs.
- **Android**: download the `.apk` file on your device and open it to install the app.

Each link always points to the latest release.

## Verify a download

Every file of a release is attested by GitHub: the attestation proves that the file was built by the official release workflow of the [PoS-Sum repository](https://github.com/Orbitale/PoS-Sum), from its source code, and has not been modified since. To check it, install the [GitHub CLI](https://cli.github.com/), log in with `gh auth login`, then run:

```bash
gh attestation verify PoS-Sum_windows_x64.exe --repo Orbitale/PoS-Sum
```

Replace `PoS-Sum_windows_x64.exe` with the name of the file you downloaded.

## Code signing policy

The Windows files will be signed with a certificate of SignPath Foundation, so that Windows does not block them. Until then, Windows may warn you or block them (Smart App Control). See the [code signing policy](/code-signing/).
