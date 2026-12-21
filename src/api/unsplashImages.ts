import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = 'lemici-unsplash-product-images-v1';
export type ProductPhoto = { imageUrl: string; photoPage?: string | null; photographer: string; photographerUrl: string; unsplashUrl: string };
let memoryCache: Record<string, ProductPhoto> | null = null;
const inFlight = new Map<string, Promise<ProductPhoto | null>>();
const failedUntil = new Map<string, number>();

const keyFor = (name: string) => name.trim().toLocaleLowerCase();

async function readCache() {
  if (memoryCache) return memoryCache;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    memoryCache = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    memoryCache = {};
  }
  return memoryCache as Record<string, ProductPhoto>;
}

export async function getUnsplashProductPhoto(productName: string): Promise<ProductPhoto | null> {
  const key = keyFor(productName);
  if (!key) return null;
  const cache = await readCache();
  if (cache[key]) return cache[key];
  if ((failedUntil.get(key) || 0) > Date.now()) return null;
  const existing = inFlight.get(key);
  if (existing) return existing;

  const request = (async () => {
    try {
      const origin = process.env.EXPO_PUBLIC_IMAGE_PROXY_ORIGIN?.replace(/\/$/, '');
      const endpoint = origin ? `${origin}/unsplash` : '/unsplash';
      const response = await fetch(`${endpoint}?query=${encodeURIComponent(productName.trim())}`);
      if (!response.ok) { failedUntil.set(key, Date.now() + 60_000); return null; }
      const result = await response.json() as ProductPhoto;
      if (!result.imageUrl || !result.photographer || !result.photographerUrl) { failedUntil.set(key, Date.now() + 60_000); return null; }
      cache[key] = result;
      memoryCache = cache;
      try { await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* Keep the in-memory result for this session. */ }
      return result;
    } catch {
      failedUntil.set(key, Date.now() + 60_000);
      return null;
    } finally {
      inFlight.delete(key);
    }
  })();
  inFlight.set(key, request);
  return request;
}

export async function invalidateUnsplashProductPhoto(productName: string, imageUrl: string) {
  const key = keyFor(productName);
  const cache = await readCache();
  if (cache[key]?.imageUrl !== imageUrl) return;
  delete cache[key];
  memoryCache = cache;
  failedUntil.set(key, Date.now() + 60 * 60_000);
  try { await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch { /* In-memory invalidation still prevents immediate retries. */ }
}
