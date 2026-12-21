# Implementation Decisions

The assignment's seven questions were not included in the workspace, so the seven answers below state the implementation decisions that can be verified in the project files.

## 1. What architecture and navigation does the app use?

Expo Router file-based routes: `app/index.tsx` is the catalog, `app/product/[id].tsx` is product details, and `app/cart.tsx` is the cart. `app/_layout.tsx` configures the stack. Shared state and API code live under `src/`.

## 2. How is catalog data supplied?

`src/api/products.js` generates 200 grocery records and exposes `getProducts({ page, limit, query })`. It simulates 350–1200 ms delay and 15% request failures. Search matches product name and category case-insensitively.

## 3. How does search prevent excessive and stale work?

`app/index.tsx` waits 450 ms after typing before requesting results, clears currently displayed results immediately on input change, and uses incrementing request IDs so obsolete responses cannot commit.

## 4. How is cart state stored and restored?

`src/store/cart.ts` uses Zustand `persist` with React Native AsyncStorage. Cart-line keys are separate from backend product IDs, so separate products with duplicate IDs can remain distinct. Quantity helpers and total selectors operate on immutable state updates.

## 5. How does offline product browsing work?

`app/index.tsx` subscribes to NetInfo. `src/api/productCache.ts` reads and writes successfully loaded unfiltered catalog pages in AsyncStorage. Offline state displays cached records or a no-cache message; connectivity recovery triggers a fresh catalog request. Cart data uses its own persistence key and remains independent.

## 6. What does the order-list fix demonstrate?

`OrderList.fixed.jsx` accepts `userId` and `fetchOrders(userId)`, invalidates obsolete effect callbacks, avoids mutating order arrays, derives case-insensitive filtering, uses ID-based list keys, and surfaces request failures with retry. `BUGFIX.md` documents eight symptoms, causes, and fixes. The highest production priority is user isolation because displaying another account's order history is a privacy failure; server authorization remains required.

## 7. What verification is available and what are its limits?

`bun test` runs `tests/core.test.ts`, covering catalog fixtures and unique IDs, pagination, case-insensitive product/category search, the simulated API failure path, duplicate backend IDs with distinct product data, and cart count/subtotal/total handling for null or invalid prices. `bunx tsc --noEmit` checks app and shared TypeScript sources. UI-driven debounce/race behavior, native AsyncStorage restoration, NetInfo transitions, live Unsplash results, and Android rendering still require a configured server/device and are not claimed as tested.
