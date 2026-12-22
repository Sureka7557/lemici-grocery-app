export function productImageKeyForName(name?: string | null) {
  return name?.trim().replace(/^(fresh|organic|classic|premium|local|everyday|farmhouse)\s+/i, '').toLocaleLowerCase();
}
