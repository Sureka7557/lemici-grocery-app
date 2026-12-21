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
const ITEM_IMAGES = {
  Apple: 'photo-1560806887-1e4cd0b6cbd6', Banana: 'photo-1571771894821-ce9b6c11b08e', Avocado: 'photo-1523049673857-eb18f1d7b578', Tomato: 'photo-1546094096-0df4bcaaa337', Spinach: 'photo-1576045057995-568f588f82fb', Carrot: 'photo-1445282768818-728615cc910a', Mango: 'photo-1553279768-865429fa0078', Potato: 'photo-1518977676601-b53f82aba655', Onion: 'photo-1508747703725-719777637510', Lemon: 'photo-1518611012118-696072aa579a',
  Milk: 'photo-1550583724-b2692b85b150', Yogurt: 'photo-1571212515416-fca6f4e8d48f', 'Cheddar Cheese': 'photo-1486297678162-eb2a19b0a32d', Butter: 'photo-1589985270826-4b7bb135bc9d', 'Free Range Eggs': 'photo-1518569656558-1f25e69d93d7', 'Oat Milk': 'photo-1600788886242-5c96aabe3757', 'Cream Cheese': 'photo-1559561853-08451507cbe7', 'Greek Yogurt': 'photo-1488477181946-6428a0291777',
  'Sourdough Bread': 'photo-1585478259715-876acc5be8eb', Bagels: 'photo-1585478259715-876acc5be8eb', Croissant: 'photo-1555507036-ab1f4038808a', 'Whole Wheat Loaf': 'photo-1509440159596-0249088772ff', 'Pita Bread': 'photo-1608198093002-ad4e005484df', Muffins: 'photo-1607958996333-41aef7caefaa',
  Pasta: 'photo-1551462147-ff29053bfc14', 'Basmati Rice': 'photo-1586201375761-83865001e31c', 'Olive Oil': 'photo-1474979266404-7eaacbcd87c5', 'Black Beans': 'photo-1585997400797-4d5b7d4b7d28', 'Peanut Butter': 'photo-1589367920969-ab8e050bbb04', 'Rolled Oats': 'photo-1517673132405-a56a62b18caf', 'Tomato Sauce': 'photo-1472476443507-c7a5948772fc', Chickpeas: 'photo-1515543904379-3d757afe72e4',
  'Potato Chips': 'photo-1566478989037-eec170784d0b', 'Dark Chocolate': 'photo-1511381939415-e44015466834', Almonds: 'photo-1508061253366-f7da158b6d46', 'Granola Bar': 'photo-1606313564200-e75d5e30476c', Popcorn: 'photo-1578849278619-e73505e9610f', Crackers: 'photo-1590080877777-3c5c8b5a15c1',
  'Orange Juice': 'photo-1600271886742-f049cd451bba', 'Sparkling Water': 'photo-1527960471264-932f39eb5846', 'Green Tea': 'photo-1556881286-fc6915169721', Coffee: 'photo-1442512595331-e89e73853f31', 'Coconut Water': 'photo-1553909489-cd47e0ef937f', 'Apple Juice': 'photo-1575596510825-f748919a7b0c',
};
const random = (max) => Math.floor(Math.random() * max);

// Deliberately imperfect records exercise client-side validation and fallbacks.
export const products = Array.from({ length: 200 }, (_, index) => {
  const category = CATEGORIES[index % CATEGORIES.length];
  const item = category.items[Math.floor(index / CATEGORIES.length) % category.items.length];
  const adjective = ADJECTIVES[(index * 7) % ADJECTIVES.length];
  const product = {
    id: `grocery-${String(index + 1).padStart(3, '0')}`,
    name: `${adjective ? `${adjective} ` : ''}${item}`,
    category: category.name,
    price: Number((0.79 + random(2200) / 100).toFixed(2)),
    unit: SIZES[random(SIZES.length)],
    image: `https://images.unsplash.com/${ITEM_IMAGES[item]}?auto=format&fit=crop&w=480&q=72`,
    imageSearch: true,
    inStock: Math.random() > 0.08,
    rating: Number((3 + Math.random() * 2).toFixed(1)),
  };
  if (index % 17 === 0) { product.image = ''; product.imageSearch = false; }
  if (index % 23 === 0) product.price = null;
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
