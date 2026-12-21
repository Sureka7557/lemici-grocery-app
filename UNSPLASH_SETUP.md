# Unsplash product photo setup

The app searches the official `https://api.unsplash.com/search/photos` endpoint through `app/unsplash+api.ts`. The access key is read only by the server route as `UNSPLASH_ACCESS_KEY`; it is not prefixed with `EXPO_PUBLIC_` and is never returned to the app. The route only returns a confidently name-matched result, the API's `urls.regular` hotlink, photographer details, and links. It returns 400/404/429/502/503 responses for invalid query, no match, rate limit, upstream failure, or missing server configuration.

## Local development

Provide `UNSPLASH_ACCESS_KEY` to the Expo server process through your private local environment. Do not commit it or put it in an Expo public variable. Expo Router API routes run in the development server; start the project with `bun run start`. The mobile app requests `/unsplash?query=<product name>`.

## Production native builds

Expo Router API routes require a deployed server for production native apps. Deploy this project with Expo Hosting/EAS Hosting using the server output already enabled in `app.json`. Add `UNSPLASH_ACCESS_KEY` as a server-side sensitive environment variable for the deployment. Set `EXPO_PUBLIC_IMAGE_PROXY_ORIGIN` to the deployed server origin during the native app build; `app.config.js` passes that origin to Expo Router. The origin is public, but the Unsplash access key remains on the server.

## Cache, matching, and attribution

`src/api/unsplashImages.ts` caches result metadata in AsyncStorage by normalized full product name, deduplicates concurrent lookups, and keeps a memory copy if storage fails. The client displays the API's returned image URL directly. If search fails or no match is found, the existing fixed product-specific image URL remains a fallback; intentionally blank assignment fixtures remain blank. Image load failures still render the card fallback.

Photo cards and details show photographer and Unsplash attribution links with `utm_source=lemici&utm_medium=referral`. The app does not download Unsplash photos; it hotlinks the returned photo URL as required by the API guidelines. If a user-facing flow later saves or reuses a photo as a download, it must call the API's `links.download_location` endpoint.

No access key or deployed proxy origin is configured in this workspace, so live Unsplash search and a 200-product image verification run cannot succeed until those server settings are supplied.
