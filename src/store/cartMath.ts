export type CartMathLine = { quantity: number; product: { price: number | null } };
export type CartIdentity = { id: string; name: string; category?: string; price: number | null; unit?: string; image?: string; imageKey?: string; rating?: number };
export type KeyedCartLine = { key: string; quantity: number; product: CartIdentity };

export function addCartProduct<T extends KeyedCartLine>(lines: T[], product: CartIdentity, createKey: () => string): T[] {
  if (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price < 0) return lines;
  const existing = lines.find((line) => {
    const saved = line.product;
    return saved.id === product.id && saved.name === product.name && saved.category === product.category &&
      saved.price === product.price && saved.unit === product.unit && saved.imageKey === product.imageKey && saved.rating === product.rating;
  });
  if (existing) return lines.map((line) => line.key === existing.key ? { ...line, quantity: line.quantity + 1 } : line);
  return [...lines, { key: createKey(), product: { ...product }, quantity: 1 } as T];
}

export const getCartItemCount = (lines: CartMathLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);
export const getCartSubtotal = (line: CartMathLine) =>
  (typeof line.product.price === 'number' && Number.isFinite(line.product.price) && line.product.price >= 0 ? line.product.price : 0) * line.quantity;
export const getCartTotal = (lines: CartMathLine[]) => lines.reduce((sum, line) => sum + getCartSubtotal(line), 0);
