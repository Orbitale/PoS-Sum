# v1.2.1 (2026-12-30)

- Point of sale: the current order is now saved as you go, so it is kept when you change page or restart the app
- Point of sale: several orders can be pending at the same time: "New order" starts another order and keeps the current one, and tabs above the current order switch between them. "Clear" closes the order, and checkout removes it from the tabs
- Security: the app now enforces a strict Content Security Policy: it only runs its own code, and only contacts GitHub, for the update check
- CSV exports: a cell that a spreadsheet would run as a formula (starting with `=`, `+`, `-` or `@`) is now prefixed with `'`, so opening an export can no longer run a formula hidden in a product name
- Saves: a save is now restored only if its structure is exactly the one of a PoS-Sum database, so a file received from someone else cannot carry triggers that would change the next sales
- Android: sales and customer details now stay on the device: they are no longer included in Google backups, nor transferred to a new device
- Android: files shared with other apps are limited to the camera captures folder
- Website: new code signing policy page, needed to have the Windows files signed by SignPath Foundation in a future version

# v1.2.0 (2026-12-30)

- Android: the app is ready to be published on Google Play. Release builds now also produce an Android App Bundle (`.aab`), required by Google Play
- Update check: the download button now opens the Google Play Store when the app was installed from it, and the website otherwise
- Android: the app is now named "PoS-Sum" on the home screen (instead of "pos_sum")
- No longer supports Android TV
- Android: disable debugger tools inspection in release builds (still available when activating debug mode during development)
- Android: release builds can be made without a signing key (left unsigned), and debug builds no longer require one
- Website: new privacy policy page

# v1.1.2 (2026-12-09)

- Add an update check in the configuration: when a new version is available on GitHub, it lists the changes since the installed version, with a button to download it. On Android, the app now requests internet access, only for this check

# v1.1.1 (2026-12-08)

- The Windows `.exe` file is now a standalone executable that runs without installation (it was previously a second installer). The `.msi` installer is still available to install the app
- Every release file is now attested by GitHub, so anyone can check that it was built by the official release workflow from the PoS-Sum repository, with `gh attestation verify <file> --repo Orbitale/PoS-Sum`
- Website: remove the search bar, explain how to verify a download, and small enhancements of the download page
- Website: screenshots of the home page can be viewed full size without leaving the page (closed with the browser's "back" button, the Escape key, or a click outside the image)
- Website: the home page redirects to the French version on a first visit with a browser in French, and remembers the language chosen with the language selector
- Website: new animated accent color for links, buttons and the home page, the home page background now spans the whole width, the full navigation bar is shown from 700px wide instead of 1440px, and switching between dark and light modes is instant

# v1.1.0 (2026-12-08)

- Revamp the configuration page, now split into "Company / Shop" and "Application" sections, and add the company details/address
- Add optional VAT support: VAT rate on products and custom products, and VAT amounts on orders and invoices
- Add a simple invoice system: print an invoice (PDF or any system-connected printer) for any order, with optional customer details
- Add order details and order editing
- Loading a shop example can update some configuration values (e.g. VAT support), additionally to replacing all products and categories
- Release files now have fixed names, so download links always point to the latest release. Linux is now available for amd64 and arm64 (AppImage and executable), macOS as a single universal disk image, and .deb/.rpm packages are no longer provided
- New website in English and French, with screenshots, downloads for every system, and this changelog
- Update libraries and dependencies, and migrate to Vitest 5

# v1.0.7 (2026-11-24)

- Add a database saves/backups system in the configuration: save the current database with an optional name, and restore a save, optionally backing up the current state first
- Releases are no longer marked as pre-releases (we got out of the "prototype" phase)
- Add a browser backend based on IndexedDB (including database saves) to ease future end-to-end tests, and maybe an "online" version

# v1.0.6 (2026-11-23)

- Use the app's numpad in more forms: products, categories, custom products, prices and comments
- Slight enhancement of the checkout window
- Add accessible labels to the quantity buttons
- Add automated tests, and run them in CI

# v1.0.5 (2026-11-22)

- Fixes for the release process

# v1.0.4 (2026-11-22)

- Update libraries and dependencies
- Refactor design for current order in the Sales page for more consistency: convert "blocks" list to an actual "table" for better proportions, rearrange buttons a bit, and make size more fixed in vertical mode.
- Add custom numpad/keyboard to avoid using the internal numpad for cash orders: the native one is slow to load and hides other buttons because its display is inconsistent across devices, so a "virtual" one integrated in the app directly is easier to handle
- Fix imported types from Bootstrap
- Rename the "Sales" page to "Point of sale"
- Add "Check" as a payment method
- Add recommended (open) prices: a product's price can be changed on each order, and the unit price or the order total can be modified at checkout
- Add comments on order lines
- Add optional custom products, created on-the-fly from the point of sale
- Add an optional "weight" field (in kg) on orders, also exported in CSV
- Add the shop name, displayed in the navigation bar, and a light/dark theme setting
- Add shop examples (snack bar, clothing shop) that can replace the products and categories from the configuration page

# v1.0.3 (2026-04-03)

- Fix product and category forms keeping the values of the previously edited item
- Fix displayed application name and description

# v1.0.2 (2026-04-03)

- Slight update on the "Sales" page to better distinguish grouped categories vs single products
- Allow products with a zero or negative price
- Fix issue on Android where app was visible under the main buttons and notification bar
- Fix an issue where the dark overlay didn't disappear when closing the menu or opening a page from the menu
- Fix javascript and css integration
- Disable the "internet access" permission: this app can be offline without issues 👍
- Update libraries and dependencies
- Update default data

# v1.0.1 (2026-03-18)

- Fixes for the release process

# v1.0.0 (2026-03-18)

First release 🚀
