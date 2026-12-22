import { writeFile } from 'node:fs/promises';
import { products } from '../src/api/products.js';

const filesByKey = {
  almonds: 'almonds.jpg', apple: 'apple.jpg', avocado: 'avocado.jpg', banana: 'banana.jpg',
  'basmati rice': 'basmati-rice.jpg', butter: 'butter.jpg', carrot: 'carrot.jpg',
  'cheddar cheese': 'cheddar-cheese.jpg', chickpeas: 'chickpeas.jpg', coffee: 'coffee.jpg',
  'cream cheese': 'cream-cheese.jpg', croissant: 'croissant.jpg', 'dark chocolate': 'dark-chocolate.jpg',
  'free range eggs': 'free-range-eggs.jpg', 'greek yogurt': 'greek-yogurt.jpg', mango: 'mango.jpg',
  milk: 'milk.jpg', muffins: 'muffins.jpg', 'olive oil': 'olive-oil.jpg', onion: 'onion.jpg',
  'orange juice': 'orange-juice.jpg', pasta: 'pasta.jpg', popcorn: 'popcorn.jpg', potato: 'potato.jpg',
  spinach: 'spinach.jpg', tomato: 'tomato.jpg', 'tomato sauce': 'tomato-sauce.jpg',
  'whole wheat loaf': 'whole-wheat-loaf.jpg',
  yogurt: 'greek-yogurt.jpg', lemon: 'lemon.jpg', 'black beans': 'black-beans.jpg',
  'peanut butter': 'peanut-butter.jpg', 'rolled oats': 'rolled-oats.jpg',
  'green tea': 'green-tea.jpg', 'apple juice': 'apple-juice.jpg',
};
const categoryByKey = {
  apple: 'produce', banana: 'produce', avocado: 'produce', tomato: 'produce', spinach: 'produce', carrot: 'produce', mango: 'produce', potato: 'produce', onion: 'produce', lemon: 'produce',
  milk: 'dairy', yogurt: 'dairy', 'cheddar cheese': 'dairy', butter: 'dairy', 'free range eggs': 'dairy', 'oat milk': 'dairy', 'cream cheese': 'dairy', 'greek yogurt': 'dairy',
  'sourdough bread': 'bakery', bagels: 'bakery', croissant: 'bakery', 'whole wheat loaf': 'bakery', 'pita bread': 'bakery', muffins: 'bakery',
  pasta: 'pantry', 'basmati rice': 'pantry', 'olive oil': 'pantry', 'black beans': 'pantry', 'peanut butter': 'pantry', 'rolled oats': 'pantry', 'tomato sauce': 'pantry', chickpeas: 'pantry',
  'potato chips': 'snacks', 'dark chocolate': 'snacks', almonds: 'snacks', 'granola bar': 'snacks', popcorn: 'snacks', crackers: 'snacks',
  'orange juice': 'beverages', 'sparkling water': 'beverages', 'green tea': 'beverages', coffee: 'beverages', 'coconut water': 'beverages', 'apple juice': 'beverages',
};

const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const header = ['id', 'name', 'brand', 'category', 'image_key', 'image_file', 'image_status'];
const rows = products.map((product) => {
  const imageFile = filesByKey[product.imageKey];
  const fallbackFile = `placeholder-${categoryByKey[product.imageKey] || 'produce'}.svg`;
  return [product.id, product.name, '', product.category ?? '', product.imageKey, imageFile || fallbackFile, imageFile ? 'matching local photo' : 'category placeholder'];
});
const csv = [header, ...rows].map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n';
await writeFile(new URL('../PRODUCT_IMAGE_INVENTORY.csv', import.meta.url), csv, 'utf8');

const matched = rows.filter((row) => row[6] === 'matching local photo').length;
console.log(JSON.stringify({ totalProducts: rows.length, uniqueIds: new Set(products.map((product) => product.id)).size, matchedProducts: matched, placeholderProducts: rows.length - matched, uniqueItems: new Set(products.map((product) => product.imageKey)).size, brandValuesAvailable: false }, null, 2));
