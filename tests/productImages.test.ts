import { describe, expect, test } from 'bun:test';
import { access, readFile } from 'node:fs/promises';
import { products } from '../src/api/products.js';
import { productImageKeyForName } from '../src/api/productImageKey';

const projectRoot = new URL('../', import.meta.url);
const readText = (path: string) => readFile(new URL(path, projectRoot), 'utf8');

describe('bundled product image inventory', () => {
  test('recovers image keys for older cached records and messy product names', () => {
    expect(productImageKeyForName('  FRESH APPLE  ')).toBe('apple');
    expect(productImageKeyForName('Organic Greek Yogurt')).toBe('greek yogurt');
    expect(productImageKeyForName(null)).toBeUndefined();
  });

  test('covers all catalog products without losing duplicate IDs', async () => {
    const csv = await readText('PRODUCT_IMAGE_INVENTORY.csv');
    const lines = csv.trim().split(/\r?\n/);
    const rows = lines.slice(1).map((line) => line.slice(1, -1).split('\",\"'));
    expect(rows).toHaveLength(200);
    expect(new Set(rows.map((row) => row[0])).size).toBe(200);
    expect(new Set(products.map((product) => product.id)).size).toBe(200);
    expect(rows.map((row) => row[0])).toEqual(products.map((product) => product.id));
    expect(rows.every((row) => row[2] === '')).toBe(true); // The source catalog defines no brands.
    expect(rows.filter((row) => row[6] === 'matching local photo')).toHaveLength(152);
    expect(rows.filter((row) => row[6] === 'category placeholder')).toHaveLength(48);
  });

  test('every inventory row resolves to a bundled photo or category placeholder', async () => {
    const source = await readText('src/api/productImages.ts');
    expect(source).not.toContain('https://');
    const photoRequires = [...source.matchAll(/^\s*(?:'([^']+)'|([a-z][a-z ]*)): require\('\.\.\/\.\.\/assets\/products\/([^']+\.jpg)'\),?$/gm)];
    const photoFiles = new Map(photoRequires.map((match) => [match[1] || match[2], match[3]]));
    expect(photoFiles.size).toBe(35);

    const lines = (await readText('PRODUCT_IMAGE_INVENTORY.csv')).trim().split(/\r?\n/).slice(1);
    for (const line of lines) {
      const [id, , , , imageKey, imageFile, status] = line.slice(1, -1).split('\",\"');
      expect(id).toMatch(/^grocery-\d{3}$/);
      await access(new URL(`assets/products/${imageFile}`, projectRoot));
      if (status === 'matching local photo') expect(photoFiles.get(imageKey)).toBe(imageFile);
      else expect(imageFile).toMatch(/^placeholder-(produce|dairy|bakery|pantry|snacks|beverages)\.svg$/);
    }
  });
});
