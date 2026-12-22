# Product image audit

## Catalog and matching

The grocery catalog is generated in `src/api/products.js`; there is no separate source dataset and no brand field. It contains 200 records, 200 unique product IDs, and 44 unique normalized product keys. The generated records represent adjective variants of those keys. `PRODUCT_IMAGE_INVENTORY.csv` lists every generated record's ID, exact generated name, available brand/category fields, normalized image key, bundled image path, and match/fallback status. Brand cells are blank because brands are not part of the source catalog.

Current totals: **152 products use a visually matching local photo; 48 use a bundled category placeholder.** The 152 includes a generic `Yogurt` item sharing the local yogurt photo used for `Greek Yogurt`. Thirty-five product keys map to photos using 34 unique JPEG files. Nine keys use placeholders: Sourdough Bread, Bagels, Oat Milk, Pita Bread, Granola Bar, Potato Chips, Crackers, Sparkling Water, and Coconut Water. Those are left on placeholders because available source mappings were missing or visually mismatched. Existing product files for lemon, peanut butter, black beans, rolled oats, green tea, and apple juice were replaced with visually checked Unsplash photos. Wrong prior sources (including a gym photo for Lemon and beer for Oat Milk) were removed.

## Offline implementation

`src/api/productImages.ts` maps normalized product keys to static `require()` calls, which lets Expo bundle the JPEGs. Missing keys resolve to one of six local category SVG illustrations. Home, product details, and cart all resolve from the same `imageKey` through `getProductImageSource`; they cannot drift to different remote results. Product photos are downloaded once at build/source preparation time and the application makes no runtime image search or product-image network requests. Existing mock product delays/failures, pagination, search, cart persistence, and offline catalog cache remain separate and intact.

The 34 JPEGs total about 0.95 MB. Each has a maximum dimension of 400 pixels and preserves its source aspect ratio, so products are not cropped out. The six category placeholders are original local artwork. Full source links and license notes are in `IMAGE_CREDITS.md`.

## Verification

Automated image tests check all 200 inventory rows, unique IDs, static photo `require()` mappings, and that every listed photo or placeholder file exists. An Android Metro export confirmed Expo packaged the local JPEG and SVG assets. Android UI testing is still pending: `adb devices` could not start the local ADB daemon, so no emulator or device was available to verify screen rendering, scrolling, and offline mode. Local bundling means product images themselves do not depend on network availability.
