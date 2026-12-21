import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function categoryFallbackIcon(category?: string | null): IconName {
  const normalized = category?.toLocaleLowerCase() || '';
  if (normalized.includes('dairy') || normalized.includes('egg')) return 'water-outline';
  if (normalized.includes('bakery')) return 'cafe-outline';
  if (normalized.includes('beverage')) return 'wine-outline';
  if (normalized.includes('snack')) return 'sparkles-outline';
  if (normalized.includes('pantry')) return 'file-tray-stacked-outline';
  return 'leaf-outline';
}
