import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { products } from '../src/api/products';
import { getProductImageSource, productImageKeyForName } from '../src/api/productImages';
import { BottomNavigation } from '../src/components/BottomNavigation';
import { useCartStore } from '../src/store/cart';
import { PoppinsText as Text } from '../src/components/PoppinsText';
import { formatRupees, isValidPrice } from '../src/utils/price';

const GREEN = '#176B45';
const CATEGORIES = [
  { name: 'Fruits & Vegetables', icon: 'leaf-outline', imageKey: 'apple', hint: 'Fresh from the farm' },
  { name: 'Dairy & Eggs', icon: 'water-outline', imageKey: 'milk', hint: 'Everyday essentials' },
  { name: 'Bakery', icon: 'cafe-outline', imageKey: 'whole wheat loaf', hint: 'Baked fresh daily' },
  { name: 'Pantry', icon: 'file-tray-stacked-outline', imageKey: 'basmati rice', hint: 'Stock up your shelves' },
  { name: 'Snacks', icon: 'sparkles-outline', imageKey: 'dark chocolate', hint: 'Little treats, big joy' },
  { name: 'Beverages', icon: 'cafe-outline', imageKey: 'orange juice', hint: 'Sip something fresh' },
] as const;

export default function CategoriesScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const add = useCartStore((state) => state.add);
  const categoryProducts = useMemo(() => selected ? products.filter((product: any) => product.category === selected) : [], [selected]);

  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
    <StatusBar style="light" />
    <View style={styles.header}>
      {selected ? <Pressable accessibilityRole="button" accessibilityLabel="Back to categories" onPress={() => setSelected(null)} hitSlop={8} style={styles.back}>
        <Ionicons name="arrow-back" size={20} color="#FFF" />
        <Text style={styles.backText}>All categories</Text>
      </Pressable> : <Text style={styles.brand}>lemici</Text>}
      <Text style={styles.title}>{selected || 'Categories'}</Text>
      <Text style={styles.subtitle}>{selected ? `${categoryProducts.length} fresh finds to explore` : 'Everything you need, in one place.'}</Text>
    </View>

    {!selected ? <FlatList
      style={styles.list}
      data={CATEGORIES}
      numColumns={2}
      keyExtractor={(item) => item.name}
      columnWrapperStyle={styles.categoryColumns}
      contentContainerStyle={styles.categoryGrid}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => {
        const count = products.filter((product: any) => product.category === item.name).length;
        return <Pressable accessibilityRole="button" accessibilityLabel={`Browse ${item.name}`} onPress={() => setSelected(item.name)} style={({ pressed }) => [styles.categoryCard, pressed && styles.pressed]}>
          <View style={styles.categoryImageWrap}>
            <Image source={getProductImageSource(item.imageKey, item.name)} style={styles.categoryImage} contentFit="contain" cachePolicy="memory-disk" />
            <View style={styles.categoryIcon}><Ionicons name={item.icon as any} size={16} color={GREEN} /></View>
          </View>
          <View style={styles.categoryCardBody}>
            <Text style={styles.categoryName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.categoryHint} numberOfLines={1}>{item.hint}</Text>
            <View style={styles.categoryFooter}><Text style={styles.productCount}>{count} products</Text><Ionicons name="arrow-forward-circle" size={22} color={GREEN} /></View>
          </View>
        </Pressable>;
      }}
    /> : <FlatList
      style={styles.list}
      data={categoryProducts}
      numColumns={2}
      key={selected}
      keyExtractor={(item: any) => String(item.id)}
      columnWrapperStyle={styles.productColumns}
      contentContainerStyle={styles.productGrid}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }: { item: any }) => {
        const imageKey = item.imageKey || productImageKeyForName(item.name);
        const price = formatRupees(item.price);
        const canAdd = isValidPrice(item.price);
        return <View style={styles.productCard}>
          <Pressable accessibilityRole="button" accessibilityLabel={`View ${item.name} details`} onPress={() => router.push({ pathname: '/product/[id]', params: { id: String(item.id), name: item.name || '', category: item.category || '', price: item.price == null ? '' : String(item.price), unit: item.unit || '', imageKey, rating: item.rating == null ? '' : String(item.rating) } })}>
            <View style={styles.productImageWrap}><Image source={getProductImageSource(imageKey, item.category)} style={styles.productImage} contentFit="contain" cachePolicy="memory-disk" recyclingKey={String(item.id)} /></View>
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{String(item.name || 'Grocery item').trim()}</Text>
              <Text style={styles.productUnit} numberOfLines={1}>{item.unit || 'Unit not listed'}</Text>
            </View>
          </Pressable>
          <View style={styles.productFooter}><Text style={styles.price}>{price}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Add ${item.name} to cart`} accessibilityState={{ disabled: !canAdd }} disabled={!canAdd} onPress={() => add({ ...item, imageKey })} style={[styles.add, !canAdd && styles.addDisabled]}><Ionicons name="add" size={19} color={canAdd ? GREEN : '#AAB5AC'} /></Pressable></View>
        </View>;
      }}
      ListEmptyComponent={<View style={styles.empty}><Ionicons name="basket-outline" size={34} color="#78A685" /><Text style={styles.emptyText}>No products in this category yet.</Text></View>}
    />}
    <BottomNavigation active="categories" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: GREEN },
  list: { flex: 1, backgroundColor: '#F7F8F4' },
  header: { backgroundColor: GREEN, paddingHorizontal: 20, paddingTop: 9, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  brand: { color: '#FFF', fontWeight: '800', fontSize: 20, letterSpacing: -0.7 },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, minHeight: 25 },
  backText: { color: '#E2F2E6', fontWeight: '500', fontSize: 12 },
  title: { color: '#FFF', fontWeight: '800', fontSize: 24, marginTop: 12 },
  subtitle: { color: '#E2F2E6', fontSize: 11, marginTop: 2 },
  categoryGrid: { paddingHorizontal: 16, paddingTop: 17, paddingBottom: 18 },
  categoryColumns: { justifyContent: 'space-between' },
  categoryCard: { width: '48.5%', backgroundColor: '#FFF', borderRadius: 19, marginBottom: 13, overflow: 'hidden', borderWidth: 1, borderColor: '#E4EAE5', shadowColor: '#172B22', shadowOpacity: 0.055, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  categoryImageWrap: { height: 116, backgroundColor: '#EEF5EF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  categoryImage: { width: '100%', height: '100%' },
  categoryIcon: { position: 'absolute', right: 9, top: 9, width: 29, height: 29, borderRadius: 10, backgroundColor: '#FFFFFFE8', alignItems: 'center', justifyContent: 'center' },
  categoryCardBody: { paddingHorizontal: 11, paddingTop: 9, paddingBottom: 10 },
  categoryName: { color: '#172B22', fontWeight: '600', fontSize: 12, lineHeight: 17, minHeight: 34 },
  categoryHint: { color: '#7A887F', fontSize: 9, marginTop: 1 },
  categoryFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  productCount: { color: GREEN, fontWeight: '500', fontSize: 9 },
  productGrid: { paddingHorizontal: 14, paddingTop: 15, paddingBottom: 18 },
  productColumns: { justifyContent: 'space-between' },
  productCard: { width: '48.5%', backgroundColor: '#FFF', borderRadius: 16, marginBottom: 12, padding: 9, borderWidth: 1, borderColor: '#E4EAE5', shadowColor: '#172B22', shadowOpacity: 0.05, shadowRadius: 7, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  productImageWrap: { height: 105, borderRadius: 11, overflow: 'hidden', backgroundColor: '#F0F4EF' },
  productImage: { width: '100%', height: '100%' },
  productInfo: { paddingTop: 8 },
  productName: { color: '#172B22', fontWeight: '600', fontSize: 11, lineHeight: 16, minHeight: 32 },
  productUnit: { color: '#68776F', fontSize: 9, marginTop: 3 },
  productFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  price: { color: GREEN, fontWeight: '600', fontSize: 11 },
  add: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#EAF5EE', alignItems: 'center', justifyContent: 'center' },
  addDisabled: { opacity: 0.55 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  empty: { alignItems: 'center', paddingTop: 35, paddingHorizontal: 12, gap: 8 },
  emptyText: { color: '#68776F', textAlign: 'center', fontSize: 11 },
});
