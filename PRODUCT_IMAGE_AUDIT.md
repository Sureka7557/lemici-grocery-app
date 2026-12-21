# Product image audit

The catalog contains 200 products generated from named grocery records in `src/api/products.js`. Product imagery is selected by exact base product name through `ITEM_IMAGES`; adjective variants reuse the same matching item photo. The 12 intentionally blank `image` values created by the `index % 17 === 0` fixture remain blank so the assignment's fallback behavior is preserved.

## URL checks performed

These direct HTTPS Unsplash URLs returned HTTP 200 with `image/jpeg` in executed PowerShell HEAD requests:

- Apple: `photo-1560806887-1e4cd0b6cbd6`
- Milk: `photo-1550583724-b2692b85b150`
- Basmati rice: `photo-1586201375761-83865001e31c`

A bulk check of the remaining mapped URLs returned `FAIL` for all requests, but a subsequent individual request for an Apple URL succeeded. This indicates a transport/check limitation; those failures do not establish that the URLs are broken. They remain unresolved pending individual checks or Android image inspection. The images have not been visually checked against each label.

## Runtime safeguards and current verification

Home, details, and cart now use `expo-image` with memory and disk caching, consistent `cover` rendering, and short transitions. Home cards show a lightweight skeleton while loading. If a proxied Unsplash result fails, it is invalidated and the product's fixed catalog URL is tried; if that also fails (or the record is intentionally blank), all three screens show the same category-aware icon fallback. The resolved URL is stored with the cart line so the same photo is used on each screen. Product data still uses the existing AsyncStorage offline cache; images previously fetched by `expo-image` can be served from its disk cache when available.

The product catalog's 44 unique fixed Unsplash photo IDs have not all been verified from this environment, and no visual review has confirmed every ID against its label. Three URLs (Apple, Milk, and Basmati rice) were confirmed with HTTP 200 and `image/jpeg`; other URLs are unresolved, not assumed broken. The official image search proxy also requires a server-side `UNSPLASH_ACCESS_KEY` and deployed origin; without them, fixed catalog URLs remain the normal fallback. Do not treat this file as a completed 200-image visual audit.
