import type { ImageProps } from 'expo-image';
import producePlaceholder from '../../assets/products/placeholder-produce.svg';
import dairyPlaceholder from '../../assets/products/placeholder-dairy.svg';
import bakeryPlaceholder from '../../assets/products/placeholder-bakery.svg';
import pantryPlaceholder from '../../assets/products/placeholder-pantry.svg';
import snacksPlaceholder from '../../assets/products/placeholder-snacks.svg';
import beveragesPlaceholder from '../../assets/products/placeholder-beverages.svg';
export { productImageKeyForName } from './productImageKey';

type ProductImageSource = NonNullable<ImageProps['source']>;

const PRODUCT_IMAGES: Record<string, ProductImageSource> = {
  almonds: require('../../assets/products/almonds.jpg'),
  apple: require('../../assets/products/apple.jpg'),
  avocado: require('../../assets/products/avocado.jpg'),
  banana: require('../../assets/products/banana.jpg'),
  'basmati rice': require('../../assets/products/basmati-rice.jpg'),
  butter: require('../../assets/products/butter.jpg'),
  carrot: require('../../assets/products/carrot.jpg'),
  'cheddar cheese': require('../../assets/products/cheddar-cheese.jpg'),
  chickpeas: require('../../assets/products/chickpeas.jpg'),
  coffee: require('../../assets/products/coffee.jpg'),
  'cream cheese': require('../../assets/products/cream-cheese.jpg'),
  croissant: require('../../assets/products/croissant.jpg'),
  'dark chocolate': require('../../assets/products/dark-chocolate.jpg'),
  'free range eggs': require('../../assets/products/free-range-eggs.jpg'),
  'greek yogurt': require('../../assets/products/greek-yogurt.jpg'),
  yogurt: require('../../assets/products/greek-yogurt.jpg'),
  lemon: require('../../assets/products/lemon.jpg'),
  'black beans': require('../../assets/products/black-beans.jpg'),
  'peanut butter': require('../../assets/products/peanut-butter.jpg'),
  'rolled oats': require('../../assets/products/rolled-oats.jpg'),
  'green tea': require('../../assets/products/green-tea.jpg'),
  'apple juice': require('../../assets/products/apple-juice.jpg'),
  mango: require('../../assets/products/mango.jpg'),
  milk: require('../../assets/products/milk.jpg'),
  muffins: require('../../assets/products/muffins.jpg'),
  'olive oil': require('../../assets/products/olive-oil.jpg'),
  onion: require('../../assets/products/onion.jpg'),
  'orange juice': require('../../assets/products/orange-juice.jpg'),
  pasta: require('../../assets/products/pasta.jpg'),
  popcorn: require('../../assets/products/popcorn.jpg'),
  potato: require('../../assets/products/potato.jpg'),
  spinach: require('../../assets/products/spinach.jpg'),
  tomato: require('../../assets/products/tomato.jpg'),
  'tomato sauce': require('../../assets/products/tomato-sauce.jpg'),
  'whole wheat loaf': require('../../assets/products/whole-wheat-loaf.jpg'),
};

const CATEGORY_BY_KEY: Record<string, string> = {
  apple: 'fruit', banana: 'fruit', avocado: 'fruit', tomato: 'fruit', spinach: 'fruit', carrot: 'fruit', mango: 'fruit', potato: 'fruit', onion: 'fruit', lemon: 'fruit',
  milk: 'dairy', yogurt: 'dairy', 'cheddar cheese': 'dairy', butter: 'dairy', 'free range eggs': 'dairy', 'oat milk': 'dairy', 'cream cheese': 'dairy', 'greek yogurt': 'dairy',
  'sourdough bread': 'bakery', bagels: 'bakery', croissant: 'bakery', 'whole wheat loaf': 'bakery', 'pita bread': 'bakery', muffins: 'bakery',
  pasta: 'pantry', 'basmati rice': 'pantry', 'olive oil': 'pantry', 'black beans': 'pantry', 'peanut butter': 'pantry', 'rolled oats': 'pantry', 'tomato sauce': 'pantry', chickpeas: 'pantry',
  'potato chips': 'snacks', 'dark chocolate': 'snacks', almonds: 'snacks', 'granola bar': 'snacks', popcorn: 'snacks', crackers: 'snacks',
  'orange juice': 'beverages', 'sparkling water': 'beverages', 'green tea': 'beverages', coffee: 'beverages', 'coconut water': 'beverages', 'apple juice': 'beverages',
};

const CATEGORY_IMAGES: Record<string, ProductImageSource> = {
  fruit: producePlaceholder,
  dairy: dairyPlaceholder,
  bakery: bakeryPlaceholder,
  pantry: pantryPlaceholder,
  snacks: snacksPlaceholder,
  beverages: beveragesPlaceholder,
};

export function getProductImageSource(imageKey?: string | null, category?: string | null): ProductImageSource {
  const key = imageKey?.trim().toLocaleLowerCase() || '';
  const productImage = PRODUCT_IMAGES[key];
  if (productImage) return productImage;
  let categoryKey = CATEGORY_BY_KEY[key];
  if (!categoryKey) {
    const normalizedCategory = category?.toLocaleLowerCase() || '';
    categoryKey = normalizedCategory.includes('dairy') ? 'dairy'
      : normalizedCategory.includes('bakery') ? 'bakery'
        : normalizedCategory.includes('pantry') ? 'pantry'
          : normalizedCategory.includes('snack') ? 'snacks'
            : normalizedCategory.includes('beverage') ? 'beverages' : 'fruit';
  }
  return CATEGORY_IMAGES[categoryKey] || producePlaceholder;
}

export function hasExactProductImage(imageKey?: string | null) {
  return Boolean(imageKey && PRODUCT_IMAGES[imageKey.trim().toLocaleLowerCase()]);
}
