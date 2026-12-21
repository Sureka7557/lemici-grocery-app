import { afterAll, describe, expect, test } from 'bun:test';
import { products, getProducts } from '../src/api/products.js';
import { addCartProduct, getCartItemCount, getCartSubtotal, getCartTotal } from '../src/store/cartMath';

const originalRandom = Math.random;
afterAll(() => { Math.random = originalRandom; });

describe('mock product catalog', () => {
  test('contains 200 stable unique product identifiers and messy fixtures', () => {
    expect(products).toHaveLength(200);
    expect(new Set(products.map((product) => product.id)).size).toBe(200);
    expect(products.some((product) => product.image === '')).toBe(true);
    expect(products.some((product) => product.price === null)).toBe(true);
  });

  test('paginates, searches case-insensitively, and exposes the failure path', async () => {
    Math.random = () => 0.5;
    const first = await getProducts({ page: 1, limit: 25 });
    const last = await getProducts({ page: 8, limit: 25 });
    expect(first.data).toHaveLength(25);
    expect(first.hasNextPage).toBe(true);
    expect(last.data).toHaveLength(25);
    expect(last.hasNextPage).toBe(false);
    expect(last.data.at(-1)?.id).toBe('grocery-200');
    const apple = await getProducts({ query: 'aPpLe', limit: 100 });
    const dairy = await getProducts({ query: 'dAiRy & eGgS', limit: 100 });
    expect(apple.data.length).toBeGreaterThan(0);
    expect(apple.data.every((product) => product.name.toLowerCase().includes('apple'))).toBe(true);
    expect(dairy.data.length).toBeGreaterThan(0);
    expect(dairy.data.every((product) => product.category === 'Dairy & Eggs')).toBe(true);
    Math.random = () => 0;
    await expect(getProducts({ page: 1, limit: 1 })).rejects.toMatchObject({ code: 'MOCK_API_FAILURE' });
  });
});

describe('cart totals', () => {
  test('keeps duplicate backend IDs distinct when product data differs', () => {
    const first = { id: 'duplicate', name: 'Milk', category: 'Dairy', price: 3, unit: '1 L' };
    const second = { ...first, name: 'Oat Milk' };
    let nextKey = 0;
    const once = addCartProduct([], first, () => `line-${++nextKey}`);
    const twice = addCartProduct(once, second, () => `line-${++nextKey}`);
    expect(twice).toHaveLength(2);
    expect(new Set(twice.map((line) => line.key)).size).toBe(2);
  });

  test('counts quantities and treats null/invalid prices as zero', () => {
    const lines = [
      { quantity: 2, product: { price: 2.5 } },
      { quantity: 3, product: { price: null } },
      { quantity: 1, product: { price: -4 } },
    ];
    expect(getCartItemCount(lines)).toBe(6);
    expect(getCartSubtotal(lines[0])).toBe(5);
    expect(getCartTotal(lines)).toBe(5);
  });
});
