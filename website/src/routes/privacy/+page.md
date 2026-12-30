---
title: Privacy policy
sidebar: false
---

_Last updated: 2026-12-10_

This privacy policy applies to the PoS-Sum application, on every platform it is distributed on (Android, including Google Play, Windows, Linux and macOS), and to this website.

## In short

PoS-Sum collects **no personal data**. There is no account, no analytics, no advertising, and no tracking. The developers of PoS-Sum never receive any information about you, your shop or your sales.

PoS-Sum is free and open source software, under the [GNU AGPL v3 license](https://github.com/Orbitale/PoS-Sum/blob/main/LICENSE). It comes with **no warranty whatsoever**, but its whole [source code](https://github.com/Orbitale/PoS-Sum) is public: anyone can audit it, in any way they want, to check what it does and make sure it has no security flaw.

## Data stored by the application

Everything you enter in PoS-Sum (products, categories, orders, customer details written on invoices, shop configuration) is stored **only on your device**, in the application's private storage. This data is never sent anywhere.

It only leaves the application when you choose to do so yourself, for example when you export a CSV file or save a backup of the database: the file is then written where you choose, and what happens to it is up to you.

On Android, the data is excluded from Google backups and from transfers to a new device, and uninstalling the application deletes it from your device.

On Windows, Linux and macOS, the data is stored in your personal folder, in a directory managed by your operating system, and it is **not deleted when you uninstall the application**: this way, you keep your products and sales if you reinstall it. You can delete this directory yourself at any time, or check that it is gone, even after uninstalling. It contains the database (`pos_sum.db`), its backups, and the display preferences of the application (language, category display):

- **Windows**:
  - `%APPDATA%\com.orbitale.pos-sum` (usually `C:\Users\<your name>\AppData\Roaming\com.orbitale.pos-sum`)
  - `%LOCALAPPDATA%\com.orbitale.pos-sum` (usually `C:\Users\<your name>\AppData\Local\com.orbitale.pos-sum`)
- **Linux**: `~/.local/share/com.orbitale.pos-sum` (or `$XDG_DATA_HOME/com.orbitale.pos-sum` when this variable is set)
- **macOS**:
  - `~/Library/Application Support/com.orbitale.pos-sum`
  - `~/Library/WebKit/com.orbitale.pos-sum`
  - `~/Library/Caches/com.orbitale.pos-sum`

On every platform, you can also delete the data at any time from the application's configuration screen.

## Internet access

PoS-Sum works entirely offline. When internet is available, the application only uses it to check whether a new version exists:

- it asks GitHub for the number of the latest release of PoS-Sum (`api.github.com`),
- and, when a newer version exists, it downloads that version's changelog (from GitHub too).

These requests contain no information about you, your shop or your sales. Like any website, GitHub can see the IP address the request comes from: see the [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

On Android, the "Internet" permission is only used for this check.

## Permissions

- **Internet**: only to check for new versions, as described above.

The application asks for no other permission: no location, contacts, camera, microphone or phone identifiers.

## This website

This website is hosted on GitHub Pages. It uses no cookies, no analytics and no tracking. The only thing it stores in your browser is the language you selected, so that it can show the right language on your next visit. GitHub, as the host, may log technical data such as IP addresses: see the [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Children

PoS-Sum is a point-of-sale tool for shops and associations, and is not directed at children. It collects no data from anyone, children included.

## Changes to this policy

If this policy changes, the new version will be published on this page, with a new "last updated" date. The history of its changes is public in the [source code repository](https://github.com/Orbitale/PoS-Sum).

## Contact

For any question about this policy, open an issue on the [PoS-Sum repository](https://github.com/Orbitale/PoS-Sum/issues).
