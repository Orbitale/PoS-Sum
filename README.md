# PoS-Sum, lightweight offline point of sale

🇫🇷 [Lire en français](README-fr.md)

Compatible with Android, Windows and Linux.

Made with Tauri and Svelte.

## Offline, and no tracking

PoS-Sum never needs internet: all your data (products, orders, configuration) stays on your device.

When internet is available, the app only uses it to check whether a new version exists, and to show its changelog. Nothing else.

**No tracking:** no account, no analytics, no ads. The app sends no information about you, your shop or your sales to anyone. The update check is a simple anonymous request to read the latest version on GitHub, which, like any website, only sees the IP address the request comes from.

## Screenshots

| Feature                                                                                            | Screenshot                                          | -   | Feature                                                                                                                                                  | Screenshot                                              |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Point of sale**<br>Select products to add them to the current order, then check out.             | ![Point of sale screen](docs/screenshot_pos.png)    |     | **Products**<br>Manage products: price, fixed or free/modifiable price, category and availability.                                                       | ![Product edition](docs/screenshot_product_update.png)  |
| **Dashboard**<br>Total revenue, number of transactions and sales per product, with CSV export.     | ![Dashboard](docs/screenshot_dashboard.png)         |     | **Categories**<br>Organize products into color-coded categories.                                                                                         | ![Categories list](docs/screenshot_categories_list.png) |
| **Orders and invoices**<br>Browse past orders, edit details, and print an invoice for any of them. | ![Order invoice](docs/screenshot_order_summary.png) |     | **Configuration**<br>Shop name and address, optional features (weight field, custom products, VAT), category grouping on the sales screen, and language. | ![Configuration](docs/screenshot_configuration.png)     |

## Installation (local development)

Requirements:

- Node.js version 22 or later
- PNPM version 10 or later
- Rust and Cargo, version 1.93 or later

To install:

- Check that you have the necessary pre-requisites for Tauri: https://tauri.app/start/prerequisites/
- Run the `pnpm install` command
- Run the `pnpm tauri dev` command to start working on the project (as a "Desktop application")

### Local mobile development

To test the app as a "Mobile application", you will need to install [Android Studio](https://developer.android.com/studio) and the NDK, and make sure the pre-requisites mentioned above are met.

Then, you can start the Android emulator to test the app locally with the `pnpm tauri android dev` command.

The `dev` mode might not work because `localhost` is not reachable from the emulator. In that case, you can run the emulator in "prod" mode with the `pnpm tauri android run` command. The only drawback of this method is that you will have to stop and restart the command every time you change the project (back-end or front-end).

## Build for release

Run the `pnpm tauri build` command to build the project for production.

- The app as a simple executable file is in the `src-tauri/target/release/pos_sum` file (or `pos_sum.exe` on Windows)
- Several installers for your platform are located in the `src-tauri/target/release/bundle/` directory.

## Code signing policy

Free code signing will be provided by [SignPath.io](https://about.signpath.io/), certificate by [SignPath Foundation](https://signpath.org/). This is not in place yet: the Windows files are still released unsigned.

The Windows files of each release will be signed in the `.github/workflows/release.yaml` workflow, after a manual approval on SignPath. What will be signed is described in `.signpath/artifact-configuration.xml`. See the full [code signing policy](https://pos-sum.app/code-signing/).

## Website

The project website is in the `website/` directory. It is built with [Sveltepress](https://sveltepress.site) from Markdown files, in English (`website/src/routes/**/+page.md`) and French (`website/src/routes/fr/**/+page.md`).

- Run `pnpm --filter pos_sum_website dev` to work on it locally.
- Run `pnpm --filter pos_sum_website build` to build it into `website/dist/`.

It is deployed to GitHub Pages by the `.github/workflows/website.yaml` workflow when `website/` or `docs/` change on `main`.
