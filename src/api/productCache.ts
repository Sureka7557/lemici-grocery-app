import AsyncStorage from '@react-native-async-storage/async-storage';
import { products } from './products';
import { isValidPrice } from '../utils/price';

const CACHE_KEY = 'lemici-products-cache-v1';
const catalogById = new Map(products.map((product) => [product.id, product]));
export async function readProductCache() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Repair legacy cached Apple/Banana prices from the current simulated catalog.
    return parsed.map((product) => {
      const current = product?.id ? catalogById.get(product.id) : undefined;
      const isAppleOrBanana = current?.imageKey === 'apple' || current?.imageKey === 'banana';
      return isAppleOrBanana && !isValidPrice(product.price) && isValidPrice(current?.price)
        ? { ...product, price: current.price }
        : product;
    });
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
