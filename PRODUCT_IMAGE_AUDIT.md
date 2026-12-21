# Product image audit

The catalog contains 200 products generated from named grocery records in `src/api/products.js`. Product imagery is selected by exact base product name through `ITEM_IMAGES`; adjective variants reuse the same matching item photo. The 12 intentionally blank `image` values created by the `index % 17 === 0` fixture remain blank so the assignment's fallback behavior is preserved.

## URL checks performed

These direct HTTPS Unsplash URLs returned HTTP 200 with `image/jpeg` in executed PowerShell HEAD requests:

- Apple: `photo-1560806887-1e4cd0b6cbd6`
- Milk: `photo-1550583724-b2692b85b150`
- Basmati rice: `photo-1586201375761-83865001e31c`

A bulk check of the remaining mapped URLs returned `FAIL` for all requests, but a subsequent individual request for an Apple URL succeeded. This indicates a transport/check limitation; those failures do not establish that the URLs are broken. They remain unresolved pending individual checks or Android image inspection. The images have not been visually checked against each label.

## Runtime safeguards

`ProductCard` displays a loading placeholder while its remote image loads and replaces failed or intentionally blank images with an icon fallback. React Native `Image` is configured with `cache: 'force-cache'` for repeat loads. Offline product data remains available from `src/api/productCache.ts`; remote photos themselves require network access and fall back if unavailable.
