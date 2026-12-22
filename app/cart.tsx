import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { getCartItemCount, getCartSubtotal, getCartTotal, useCartStore } from '../src/store/cart';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getProductImageSource, productImageKeyForName } from '../src/api/productImages';
import { BottomNavigation } from '../src/components/BottomNavigation';
import { PoppinsText as Text } from '../src/components/PoppinsText';
import { formatRupees, isValidPrice } from '../src/utils/price';

const GREEN = '#18794E';
function CartProductImage({ imageKey, productName, category, style }: { imageKey?: string; productName: string; category?: string; style: any }) {
  const resolvedKey = imageKey || productImageKeyForName(productName);
  return <Image source={getProductImageSource(resolvedKey, category)} style={style} contentFit="contain" cachePolicy="memory-disk" transition={80} />;
}

export default function CartScreen() {
  const lines = useCartStore((state) => state.lines);
  const increase = useCartStore((state) => state.increase);
  const decrease = useCartStore((state) => state.decrease);
  const remove = useCartStore((state) => state.remove);
  const count = getCartItemCount(lines);

  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
    <StatusBar barStyle="dark-content" />
    <View style={styles.header}><Pressable onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={19} color={GREEN} /><Text style={styles.backText}>Continue shopping</Text></Pressable><Text style={styles.title}>Your basket</Text><Text style={styles.subtitle}>{count} {count === 1 ? 'item' : 'items'} selected</Text></View>
    {lines.length === 0 ? <View style={styles.empty}><Ionicons name="basket-outline" size={58} color="#77A184" /><Text style={styles.emptyTitle}>Your basket is waiting</Text><Text style={styles.emptyText}>Add a few fresh favorites and they’ll show up here.</Text><Pressable onPress={() => router.replace('/')} style={styles.shop}><Text style={styles.shopText}>Explore groceries</Text></Pressable></View> : <>
      <ScrollView contentContainerStyle={styles.list}>{lines.map((line) => {
        return <View key={line.key} style={styles.row}>
          <CartProductImage imageKey={line.product.imageKey} productName={line.product.name} category={line.product.category} style={styles.image} />
          <View style={styles.info}><Text style={styles.name} numberOfLines={2}>{line.product.name}</Text><Text style={styles.unit}>{line.product.unit || 'Unit not listed'}</Text><Text style={styles.price}>{formatRupees(line.product.price)}</Text>
            <View style={styles.controls}><Pressable accessibilityLabel="Decrease quantity" onPress={() => decrease(line.key)} style={styles.step}><Ionicons name="remove" size={16} color={GREEN} /></Pressable><Text style={styles.quantity}>{line.quantity}</Text><Pressable accessibilityLabel="Increase quantity" onPress={() => increase(line.key)} style={styles.step}><Ionicons name="add" size={16} color={GREEN} /></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Delete item" onPress={() => remove(line.key)} style={styles.remove}><Ionicons name="trash-outline" size={17} color="#9A554B" /></Pressable></View>
          </View><Text style={styles.subtotal}>{formatRupees(isValidPrice(line.product.price) ? getCartSubtotal(line) : null)}</Text>
        </View>;
      })}</ScrollView>
      <View style={styles.summary}><View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.total}>{formatRupees(getCartTotal(lines))}</Text></View><Text style={styles.summaryHint}>Subtotal for {count} {count === 1 ? 'item' : 'items'}</Text></View>
    </>}
    <BottomNavigation active="cart" />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: '#F6F8F3' }, header: { backgroundColor: '#FFF', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18, borderBottomWidth: 1, borderColor: '#E9EEE8' }, back: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 7 }, backText: { color: GREEN, fontSize: 14, fontWeight: '700' }, title: { color: '#20372A', fontSize: 27, fontWeight: '800', marginTop: 8 }, subtitle: { color: '#829087', fontSize: 13, marginTop: 3 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }, emptyIcon: { fontSize: 60 }, emptyTitle: { color: '#20372A', fontSize: 20, fontWeight: '800', marginTop: 14 }, emptyText: { color: '#829087', textAlign: 'center', lineHeight: 20, marginTop: 8 }, shop: { marginTop: 20, backgroundColor: GREEN, borderRadius: 13, paddingHorizontal: 20, paddingVertical: 13 }, shopText: { color: '#FFF', fontWeight: '700' }, list: { padding: 14, paddingBottom: 20 }, row: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFF', padding: 11, borderRadius: 16, marginBottom: 11, borderWidth: 1, borderColor: '#E9EEE8' }, image: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#EDF5E9' }, imageFallback: { alignItems: 'center', justifyContent: 'center' }, info: { flex: 1, paddingHorizontal: 11 }, name: { color: '#26382D', fontSize: 14, fontWeight: '600' }, unit: { color: '#87928A', fontSize: 11, marginTop: 3 }, price: { color: GREEN, fontWeight: '600', marginTop: 4 }, controls: { flexDirection: 'row', alignItems: 'center', marginTop: 7 }, step: { width: 27, height: 27, borderRadius: 8, backgroundColor: '#E8F3E9', alignItems: 'center', justifyContent: 'center' }, stepText: { color: GREEN, fontSize: 16, fontWeight: '700' }, quantity: { color: '#26382D', fontWeight: '700', paddingHorizontal: 9 }, remove: { marginLeft: 9, padding: 4 }, removeText: { color: '#9A554B', fontSize: 11, fontWeight: '600' }, subtotal: { color: '#26382D', fontWeight: '600', fontSize: 12, paddingTop: 2 }, summary: { backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#E9EEE8', padding: 20, paddingBottom: 28 }, totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, totalLabel: { color: '#26382D', fontSize: 16, fontWeight: '700' }, total: { color: GREEN, fontSize: 24, fontWeight: '600' }, summaryHint: { color: '#87928A', marginTop: 4, fontSize: 11 } });
