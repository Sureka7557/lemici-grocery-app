import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addCartProduct } from './cartMath';
export { getCartItemCount, getCartSubtotal, getCartTotal } from './cartMath';

export type CartProduct = { id: string; name: string; category?: string; price: number | null; unit?: string; image?: string; rating?: number };
export type CartLine = { key: string; product: CartProduct; quantity: number };
type CartState = { lines: CartLine[]; add: (product: CartProduct) => void; remove: (key: string) => void; increase: (key: string) => void; decrease: (key: string) => void; clear: () => void };

// Each addition is a distinct cart line so duplicated backend IDs never merge unrelated products.
let nextLine = 0;
const makeKey = (product: CartProduct) => `${String(product.id || 'product')}-${Date.now().toString(36)}-${(++nextLine).toString(36)}`;

export const useCartStore = create<CartState>()(persist((set) => ({
  lines: [],
  add: (product) => set((state) => ({ lines: addCartProduct(state.lines, product, () => makeKey(product)) })),
  remove: (key) => set((state) => ({ lines: state.lines.filter((line) => line.key !== key) })),
  increase: (key) => set((state) => ({ lines: state.lines.map((line) => line.key === key ? { ...line, quantity: line.quantity + 1 } : line) })),
  decrease: (key) => set((state) => ({ lines: state.lines.flatMap((line) => line.key !== key ? [line] : line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : []) })),
  clear: () => set({ lines: [] }),
}), {
  name: 'lemici-shopping-cart-v1',
  storage: createJSONStorage(() => AsyncStorage),
  // Storage errors must not reject or roll back in-memory Zustand updates.
  onRehydrateStorage: () => (_state, error) => { if (error) console.warn('Cart restore failed; using the in-memory cart.', error); },
  partialize: (state) => ({ lines: state.lines }),
}));

