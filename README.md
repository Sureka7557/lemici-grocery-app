# Lemici Grocery Ordering App

A React Native and Expo grocery shopping app developed for the Lemici internship assignment. It includes a simulated paginated catalog, debounced search, product details, a persistent cart, offline product caching, and locally bundled product images.

> The Expo app display name and slug in `app.json` are currently `Groco` / `groco`. The repository and assignment are referred to as Lemici here.

## Features

### Product browsing

- Two-column product grid with product names, categories, prices, units, ratings, and cart controls.
- 20 products per page, infinite scrolling, pull-to-refresh, loading/error/retry and empty states.
- The simulated API has a 350–1200 ms delay and a 15% failure rate.
- Search is debounced by 450 ms, matches product names and categories case-insensitively, clears old results immediately, and ignores stale responses.

### Product images

- Static `require()` mappings bundle product JPEGs for offline use; no image search or photo download runs in the app.
- 152 generated product records use matching photos; 48 use one of six local category placeholders.
- Home, product details, and cart use the same normalized product image key.
- See `PRODUCT_IMAGE_INVENTORY.csv` for every generated record and `IMAGE_CREDITS.md` for sources, licensing, and attribution notes.

### Cart and offline support

- Zustand cart with AsyncStorage persistence, quantity controls, subtotals, total and item count.
- Cart lines use independent keys, so products with duplicate backend IDs and different details remain separate.
- NetInfo tracks connectivity. Successfully loaded catalog products are cached in AsyncStorage and shown when offline; the cart remains locally available.

## Technology

| Package/tool | Use |
| --- | --- |
| Expo SDK 58, React Native 0.88 | Mobile app and native runtime |
| Expo Router | File-based navigation |
| TypeScript and JavaScript | Screens and app logic |
| Bun | Package management, scripts, and tests |
| Zustand, AsyncStorage | Cart state and persistence; product cache |
| NetInfo | Connectivity status |
| `expo-image` | Local image rendering and caching |
| `@expo/vector-icons` | UI icons |
| FlatList | Virtualized two-column catalog |

## Project structure

```text
app/
  _layout.tsx
  index.tsx
  cart.tsx
  product/[id].tsx
assets/
  products/                 # 34 JPEG photos and six SVG placeholders
src/
  api/
    productCache.ts
    productImageKey.ts
    productImages.ts        # Static require() image map and fallbacks
    products.js             # Generated catalog and simulated API
  store/
    cart.ts
    cartMath.ts
  types/assets.d.ts
tests/
  core.test.ts
  productImages.test.ts
scripts/
  generate-image-inventory.mjs
```

The catalog is generated in `src/api/products.js`; there is no separate dataset file and no brand field. The 200 generated product IDs are unique. The cart supports separate lines for duplicate IDs.

## Setup

Requirements: Bun, Node.js supported by the project’s Expo SDK, and Expo Go or an Android emulator for device runs.

```sh
bun install
bunx expo start
```

For a connected Android emulator:

```sh
bunx expo start --android
```

Product images and category placeholders are bundled, so displaying them does not require internet access.

## Tests and checks

```sh
bun test
bunx tsc --noEmit
bunx expo lint
bunx expo config --type public
bunx expo export --platform android --output-dir .expo-check
```

The Bun suite covers catalog fixtures, pagination/search/API failure behavior, cart totals, and all 200 image inventory rows, including unique IDs and existence of every photo or placeholder file.

### Verification status

- [x] `bun test` — 7 tests passed.
- [x] `bunx tsc --noEmit`.
- [x] `bunx expo lint`.
- [x] `bunx expo config --type public`.
- [x] Android Expo bundle export; local JPEG and SVG assets were included.
- [ ] Android screen rendering, scrolling, and offline behavior on a device/emulator. `adb devices` could not start the local ADB daemon in this environment.
- [ ] Manual cold/warm startup, rapid typing, refresh, and cart persistence checks.

Do not treat unchecked device/manual scenarios as completed tests. See `PROJECT_STATUS.md` for further verification limits.

## Android APK build

The `preview` EAS profile in `eas.json` is configured for an APK:

```sh
bunx eas-cli login
bunx eas-cli build:configure
bunx eas-cli build --platform android --profile preview
```

Download the APK from the completed EAS build page. A cloud APK build has not been run as part of the checks above.

## GitHub submission

After creating an empty GitHub repository and replacing the placeholder URL:

```sh
git add .
git commit -m "Prepare Lemici grocery app submission"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

These are instructions only; no commit or push is claimed as performed.

## Assignment files

- `BUGFIX.md` and `OrderList.fixed.jsx` — order-list bug analysis and corrected example.
- `DECISIONS.md` — implementation decisions and verification limits.
- `AI_LOG.md` — AI interaction record/template.
- `IMAGE_CREDITS.md` — photo source URLs, licensing and attribution notes.
- `PRODUCT_IMAGE_INVENTORY.csv` — per-product image status.
- `PROJECT_STATUS.md` — project phases and check status.
