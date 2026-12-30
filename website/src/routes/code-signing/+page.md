---
title: Code signing policy
sidebar: false
---

Free code signing will be provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

**This is not in place yet**: the Windows files are still released unsigned. This page describes how they will be signed.

## What will be signed

The Windows files of each release will be signed: the standalone executable (`PoS-Sum_windows_x64.exe`) and the installer (`PoS-Sum_windows_x64.msi`), including the application it installs. The signature will show that the file comes from the PoS-Sum project and has not been modified since it was signed, and it will let Windows (Smart App Control, SmartScreen) run it without blocking it.

Only files built from the [PoS-Sum source code](https://github.com/Orbitale/PoS-Sum) will be signed. They will be built by the official release workflow, on GitHub's servers, and each signing request will be approved by hand by a member of the team below. Files built anywhere else will never be signed.

## Team roles

- Committers and reviewers: [members of the Orbitale organization](https://github.com/orgs/Orbitale/people)
- Approvers: [Pierstoval](https://github.com/Pierstoval)

## Privacy

PoS-Sum sends no information about you, your shop or your sales to anyone. Its only network access is the check for new versions, which asks GitHub for the latest release of PoS-Sum. See the [privacy policy](/privacy/) for details.

## Verify a signature

Once the files are signed, you will be able to check a signature on Windows: right-click the downloaded file, open **Properties**, then the **Digital Signatures** tab: the signer must be **SignPath Foundation**. Already today, every file of a release, on every platform, can also be checked with its [GitHub attestation](/download/#Verify-a-download).
