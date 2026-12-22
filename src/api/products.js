const CATEGORIES = [
  { name: 'Fruits & Vegetables', items: ['Apple', 'Banana', 'Avocado', 'Tomato', 'Spinach', 'Carrot', 'Mango', 'Potato', 'Onion', 'Lemon'] },
  { name: 'Dairy & Eggs', items: ['Milk', 'Yogurt', 'Cheddar Cheese', 'Butter', 'Free Range Eggs', 'Oat Milk', 'Cream Cheese', 'Greek Yogurt'] },
  { name: 'Bakery', items: ['Sourdough Bread', 'Bagels', 'Croissant', 'Whole Wheat Loaf', 'Pita Bread', 'Muffins'] },
  { name: 'Pantry', items: ['Pasta', 'Basmati Rice', 'Olive Oil', 'Black Beans', 'Peanut Butter', 'Rolled Oats', 'Tomato Sauce', 'Chickpeas'] },
  { name: 'Snacks', items: ['Potato Chips', 'Dark Chocolate', 'Almonds', 'Granola Bar', 'Popcorn', 'Crackers'] },
  { name: 'Beverages', items: ['Orange Juice', 'Sparkling Water', 'Green Tea', 'Coffee', 'Coconut Water', 'Apple Juice'] },
];

const ADJECTIVES = ['Fresh', 'Organic', 'Classic', 'Premium', 'Local', 'Everyday', 'Farmhouse', ''];
const SIZES = ['250 g', '500 g', '1 kg', '1 L', '6 pack', 'each'];
const random = (max) => Math.floor(Math.random() * max);

// Deliberately imperfect records exercise client-side validation and fallbacks.
export const products = Array.from({ length: 200 }, (_, index) => {
  const category = CATEGORIES[index % CATEGORIES.length];
  const item = category.items[Math.floor(index / CATEGORIES.length) % category.items.length];
  const adjective = ADJECTIVES[(index * 7) % ADJECTIVES.length];
  const product = {
    id: `grocery-${String(index + 1).padStart(3, '0')}`,
    name: `${adjective ? `${adjective} ` : ''}${item}`,
    imageKey: item.toLocaleLowerCase(),
    category: category.name,
    price: Number((0.79 + random(2200) / 100).toFixed(2)),
    unit: SIZES[random(SIZES.length)],
    inStock: Math.random() > 0.08,
    rating: Number((3 + Math.random() * 2).toFixed(1)),
  };
  if (index % 17 === 0) product.image = '';
  // Keep the first Apple price available while retaining the same null-price fixtures.
  if ((index % 23 === 0 && item !== 'Apple') || index === 1) product.price = null;
  if (index % 31 === 0) product.name = `  ${product.name.toUpperCase()}  `;
  if (index % 37 === 0) product.category = null;
  if (index % 41 === 0) delete product.unit;
  return product;
});

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetch a page of mock products. Fails randomly 15% of the time. */
export async function getProducts({ page = 1, limit = 20, query = '' } = {}) {
  await delay(350 + random(851));
  if (Math.random() < 0.15) {
    const error = new Error('Temporary grocery service error. Please try again.');
    error.code = 'MOCK_API_FAILURE';
    throw error;
  }
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.min(100, Math.max(1, Math.floor(Number(limit) || 20)));
  const normalizedQuery = String(query).trim().toLocaleLowerCase();
  const source = normalizedQuery ? products.filter((product) => `${product.name || ''} ${product.category || ''}`.toLocaleLowerCase().includes(normalizedQuery)) : products;
  const start = (safePage - 1) * safeLimit;
  return {
    data: source.slice(start, start + safeLimit),
    page: safePage,
    limit: safeLimit,
    total: source.length,
    totalPages: Math.ceil(source.length / safeLimit),
    hasNextPage: start + safeLimit < source.length,
  };
}

export default getProducts;
