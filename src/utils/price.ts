export function isValidPrice(price: unknown): price is number {
  return typeof price === 'number' && Number.isFinite(price) && price >= 0;
}

export function formatRupees(price: unknown): string {
  return isValidPrice(price) ? `₹${price.toFixed(2)}` : 'Price unavailable';
}
