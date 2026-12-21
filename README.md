# Lemici Grocery App

Expo and React Native grocery shopping demo built with JavaScript/JSX and TypeScript screens. It includes a mock paginated catalog, search, product details, a persisted cart, and offline product caching.

## Requirements

- Bun installed
- Node.js supported by the installed Expo SDK
- Android Studio emulator or Android device for Android runs
- EAS account for cloud APK builds

## Setup with Bun

```sh
bun install
bun run start
```

Scan the Expo QR code with a compatible Expo Go app, or choose a platform from the terminal. This repository has a `bun.lock`; use Bun to keep dependency resolution consistent. No dependencies need to be installed separately for the implemented app.

## Android

Start Metro with `bun run start`, then press `a` to open the configured Android emulator. Alternatively run:

```sh
bun run android
```

For a physical Android device, enable USB debugging and use Expo's device selection flow. Network image loading and offline behavior are easiest to inspect on a device or emulator.

## Tests and checks

Run the Bun test suite and TypeScript check with:

```sh
bun test
bunx tsc --noEmit
```

The automated suite covers catalog fixtures, unique generated IDs, pagination boundaries, case-insensitive product/category search, the simulated API failure path, and cart total/count handling for invalid prices. Manual checks are still required for rapid UI typing/races, AsyncStorage restore on app restart, and NetInfo offline/online transitions. Mock API requests have random delays and a 15% failure rate, so retry states may appear during manual checks.

Previously run checks are recorded in `PROJECT_STATUS.md`. AsyncStorage round-trip and NetInfo transition checks need a native runtime; Node-only execution cannot represent those device APIs.

## Build an installable Android APK with EAS

The `preview` APK profile is already configured in `eas.json`. Authenticate, configure the project once if required, and build:

```sh
bunx eas-cli login
bunx eas-cli build:configure
bunx eas-cli build --platform android --profile preview
```

EAS prints a build URL; download the APK artifact from the completed build page and install it on an Android device. The `android.buildType: "apk"` setting is what requests an APK instead of the default Android App Bundle. For live Unsplash photo search in a release app, follow `UNSPLASH_SETUP.md` and set the deployed proxy origin in `EXPO_PUBLIC_IMAGE_PROXY_ORIGIN` during the build; do not expose `UNSPLASH_ACCESS_KEY` to the app.

## Push to GitHub

After creating an empty GitHub repository and setting its URL:

```sh
git add .
git commit -m "Prepare Lemici grocery app submission"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

These commands are instructions only; no commit or push is claimed as performed.

## Main files

- `app/index.tsx` — grocery catalog, debounced search, connectivity handling
- `app/product/[id].tsx` — product detail route
- `app/cart.tsx` — cart screen
- `src/api/products.js` — mock catalog and paginated search API
- `src/api/productCache.ts` — AsyncStorage product cache
- `src/store/cart.ts` — Zustand cart and persistence
- `OrderList.fixed.jsx` — standalone fixed order list example
- `BUGFIX.md` — order list bug review
- `PROJECT_STATUS.md` — phase and verification status
