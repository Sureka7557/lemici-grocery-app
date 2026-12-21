import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY = 'lemici-products-cache-v1';
export async function readProductCache() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Could not read product cache.', error);
    return [];
  }
}

export async function writeProductCache(products: unknown[]) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(products));
    return true;
  } catch (error) {
    console.warn('Could not save product cache.', error);
    return false;
  }
}
