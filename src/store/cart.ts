import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addCartProduct } from './cartMath';
import { isValidPrice } from '../utils/price';
import { products } from '../api/products';
export { getCartItemCount, getCartSubtotal, getCartTotal } from './cartMath';

export type CartProduct = { id: string; name: string; category?: string; price: number | null; unit?: string; image?: string; imageKey?: string; rating?: number };
export type CartLine = { key: string; product: CartProduct; quantity: number };
type CartState = { lines: CartLine[]; add: (product: CartProduct) => void; remove: (key: string) => void; increase: (key: string) => void; decrease: (key: string) => void; clear: () => void };

// Each addition is a distinct cart line so duplicated backend IDs never merge unrelated products.
let nextLine = 0;
const makeKey = (product: CartProduct) => `${String(product.id || 'product')}-${Date.now().toString(36)}-${(++nextLine).toString(36)}`;
const catalogById = new Map(products.map((product) => [product.id, product]));

export const useCartStore = create<CartState>()(persist((set) => ({
  lines: [],
  add: (product) => {
    if (!isValidPrice(product.price)) return;
    set((state) => ({ lines: addCartProduct(state.lines, product, () => makeKey(product)) }));
  },
  remove: (key) => set((state) => ({ lines: state.lines.filter((line) => line.key !== key) })),
  increase: (key) => set((state) => ({ lines: state.lines.map((line) => line.key === key && isValidPrice(line.product.price) ? { ...line, quantity: line.quantity + 1 } : line) })),
  decrease: (key) => set((state) => ({ lines: state.lines.flatMap((line) => line.key !== key ? [line] : line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []) })),
  clear: () => set({ lines: [] }),
}), {
  name: 'lemici-shopping-cart-v1',
  storage: createJSONStorage(() => AsyncStorage),
  merge: (persistedState, currentState) => {
    const saved = persistedState as Partial<CartState> | undefined;
    const lines = (saved?.lines || []).map((line) => {
      const current = catalogById.get(line.product.id);
      const isAppleOrBanana = current?.imageKey === 'apple' || current?.imageKey === 'banana';
      return isAppleOrBanana && !isValidPrice(line.product.price) && isValidPrice(current?.price)
        ? { ...line, product: { ...line.product, price: current.price } }
        : line;
    });
    return { ...currentState, ...saved, lines };
  },
  // Storage errors must not reject or roll back in-memory Zustand updates.
  onRehydrateStorage: () => (_state, error) => { if (error) console.warn('Cart restore failed; using the in-memory cart.', error); },
  partialize: (state) => ({ lines: state.lines }),
}));

