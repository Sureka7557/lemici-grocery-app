import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { getProducts } from '../src/api/products';
import { router } from 'expo-router';
import { getCartItemCount, useCartStore } from '../src/store/cart';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import NetInfo from '@react-native-community/netinfo';
import { readProductCache, writeProductCache } from '../src/api/productCache';
import { getUnsplashProductPhoto, invalidateUnsplashProductPhoto, ProductPhoto } from '../src/api/unsplashImages';
import { categoryFallbackIcon } from '../src/utils/categoryFallbackIcon';

const GREEN = '#18794E';
const PAGE_SIZE = 20;
const CATEGORY_CHIPS = [
  { name: 'All', icon: 'apps-outline' }, { name: 'Fruits & Vegetables', icon: 'leaf-outline' },
  { name: 'Dairy & Eggs', icon: 'water-outline' }, { name: 'Bakery', icon: 'cafe-outline' },
  { name: 'Pantry', icon: 'file-tray-stacked-outline' }, { name: 'Snacks', icon: 'sparkles-outline' }, { name: 'Beverages', icon: 'cafe-outline' },
];

const ProductCard = memo(function ProductCard({ product, onAdd, quantity, lineKey, onDecrease }: { product: any; onAdd: (product: any) => void; quantity: number; lineKey?: string; onDecrease: (key: string) => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoading, setImageLoading] = useState(Boolean(product.imageSearch));
  const [photo, setPhoto] = useState<ProductPhoto | null>(null);
  useEffect(() => {
    let active = true;
    setPhoto(null);
    setImageFailed(false);
    if (product.imageSearch && product.name?.trim()) {
      setImageLoading(true);
      void getUnsplashProductPhoto(product.name).then((result) => { if (active) { setPhoto(result); setImageFailed(false); setImageLoading(Boolean(result?.imageUrl || product.image?.trim())); } });
    }
    return () => { active = false; };
  }, [product.id, product.imageSearch, product.name]);
  const price = typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0
    ? `$${product.price.toFixed(2)}` : 'Price unavailable';
  const image = photo?.imageUrl || (typeof product.image === 'string' && product.image.trim() ? product.image : null);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`View ${product.name || 'product'} details`} onPress={() => router.push({ pathname: '/product/[id]', params: { id: String(product.id), name: product.name || '', category: product.category || '', price: product.price == null ? '' : String(product.price), unit: product.unit || '', image: image || '', rating: product.rating == null ? '' : String(product.rating), photographer: photo?.photographer || '', photographerUrl: photo?.photographerUrl || '', photoPage: photo?.photoPage || '', unsplashUrl: photo?.unsplashUrl || '' } })} style={styles.card}>
      <View style={styles.imageBox}>
        {image && !imageFailed ? <><Image source={{ uri: image }} style={styles.image} contentFit="cover" cachePolicy="memory-disk" recyclingKey={String(product.id)} transition={120} onLoad={() => setImageLoading(false)} onError={() => { if (photo) { void invalidateUnsplashProductPhoto(product.name, photo.imageUrl); setImageLoading(Boolean(product.image?.trim())); setPhoto(null); } else { setImageLoading(false); setImageFailed(true); } }} />{imageLoading ? <View pointerEvents="none" style={styles.imageSkeleton}><View style={styles.skeletonCircle} /><View style={styles.skeletonLine} /><View style={[styles.skeletonLine, styles.skeletonLineShort]} /></View> : null}</> : (
          <View style={styles.imageFallback}><Ionicons name={categoryFallbackIcon(product.category)} size={34} color="#78A685" /><Text style={styles.fallbackText}>{product.category || 'Grocery'} pick</Text></View>
        )}
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.category} numberOfLines={1}>{typeof product.category === 'string' && product.category.trim() ? product.category.trim() : 'Grocery'}</Text>
        <Text style={styles.productName} numberOfLines={2}>{typeof product.name === 'string' && product.name.trim() ? product.name.trim() : 'Fresh grocery item'}</Text>
        <View style={styles.priceRow}><Text style={styles.price}>{price}</Text><Text style={styles.rating}><Ionicons name="star" size={12} color="#D6A531" /> {Number.isFinite(product.rating) ? product.rating.toFixed(1) : '—'}</Text></View>
        <Text style={styles.unit}>{typeof product.unit === 'string' && product.unit.trim() ? `per ${product.unit.trim()}` : 'unit not listed'}</Text>
        {photo ? <View style={styles.creditRow}><Text style={styles.photoCredit}>Photo by </Text><Text numberOfLines={1} style={styles.photoLink} onPress={() => Linking.openURL(`${photo.photographerUrl}?utm_source=lemici&utm_medium=referral`)}>{photo.photographer}</Text><Text style={styles.photoCredit}> on </Text><Text style={styles.photoLink} onPress={() => Linking.openURL(`${photo.unsplashUrl}?utm_source=lemici&utm_medium=referral`)}>Unsplash</Text></View> : null}
        {quantity ? <View style={styles.quantityControl}><Pressable accessibilityLabel="Decrease quantity" onPress={() => lineKey && onDecrease(lineKey)} style={styles.quantityButton}><Ionicons name="remove" size={17} color="#176B45" /></Pressable><Text style={styles.quantityValue}>{quantity}</Text><Pressable accessibilityLabel="Increase quantity" onPress={() => onAdd({ ...product, image: image || '' })} style={styles.quantityButton}><Ionicons name="add" size={17} color="#176B45" /></Pressable></View> : <Pressable accessibilityRole="button" onPress={() => onAdd({ ...product, image: image || '' })} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}><Ionicons name="add" size={17} color="#176B45" /><Text style={styles.addText}>Add</Text></Pressable>}
      </View>
    </Pressable>
  );
});

export default function Home() {
  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const cartCount = useCartStore((state) => getCartItemCount(state.lines));
  const addToCart = useCartStore((state) => state.add);
  const cartLines = useCartStore((state) => state.lines);
  const decreaseCart = useCartStore((state) => state.decrease);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeQuery, setActiveQuery] = useState('');
  const [isOffline, setIsOffline] = useState(false);
  const [networkKnown, setNetworkKnown] = useState(false);
  const onlineRef = useRef(true);
  const requestLock = useRef(false);
  const requestId = useRef(0);
  const itemsRef = useRef<any[]>([]);
  itemsRef.current = items;

  const loadPage = useCallback(async (requestedPage: number, mode = 'more', search = activeQuery, force = false) => {
    if (!onlineRef.current) {
      const cached = await readProductCache();
      const offlineItems = search ? cached.filter((p: any) => `${p.name || ''} ${p.category || ''}`.toLowerCase().includes(search.trim().toLowerCase())) : cached;
      itemsRef.current = offlineItems;
      setItems(offlineItems);
      setHasMore(false);
      setLoading(false);
      setRefreshing(false);
      setError(cached.length ? '' : 'No saved groceries are available offline yet.');
      return;
    }
    if (requestLock.current && !force) return;
    const id = ++requestId.current;
    requestLock.current = true;
    if (mode === 'refresh') setRefreshing(true);
    else if (requestedPage === 1 && itemsRef.current.length === 0) setLoading(true);
    else setLoadingMore(true);
    setError('');
    try {
      const result = await getProducts({ page: requestedPage, limit: PAGE_SIZE, query: search });
      if (id !== requestId.current) return;
      const nextItems = requestedPage === 1 ? result.data : [...itemsRef.current, ...result.data];
      itemsRef.current = nextItems;
      setItems(nextItems);
      setPage(result.page);
      setHasMore(result.hasNextPage);
      if (!search) {
        void writeProductCache(nextItems);
      }
    } catch (err: any) {
      if (id === requestId.current) setError(err?.message || 'Could not load products. Please try again.');
    } finally {
      if (id === requestId.current) {
        requestLock.current = false;
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  }, [activeQuery]);

  useEffect(() => {
    let active = true;
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected !== false && state.isInternetReachable !== false;
      const wasOffline = !onlineRef.current;
      onlineRef.current = connected;
      setIsOffline(!connected);
      setNetworkKnown(true);
      if (!connected) {
        requestId.current += 1;
        requestLock.current = false;
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
        void readProductCache().then((cached) => {
          if (active && !query.trim()) {
            itemsRef.current = cached;
            setItems(cached);
            setHasMore(false);
            setLoading(false);
            setError(cached.length ? '' : 'No saved groceries are available offline yet.');
          }
        });
      } else if (wasOffline && active && !query.trim()) {
        setPage(1);
        setHasMore(true);
        loadPage(1, 'initial', '', true);
      }
    });
    return () => { active = false; unsubscribe(); };
  }, [loadPage, query]);

  useEffect(() => {
    let active = true;
    const requestAtStart = requestId.current;
    void readProductCache().then((cached) => {
      if (active && requestAtStart === requestId.current && itemsRef.current.length === 0 && cached.length > 0) {
        itemsRef.current = cached;
        setItems(cached);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => { if (networkKnown && onlineRef.current) loadPage(1, 'initial'); }, [loadPage, networkKnown]);
  useEffect(() => {
    if (query === activeQuery) return undefined;
    const timer = setTimeout(() => {
      setActiveQuery(query);
      setPage(1);
      setHasMore(true);
      loadPage(1, 'initial', query, true);
    }, 450);
    return () => clearTimeout(timer);
  }, [query, activeQuery, loadPage]);
  const changeQuery = (value: string) => {
    setQuery(value);
    requestId.current += 1;
    requestLock.current = false;
    itemsRef.current = [];
    setItems([]);
    setError('');
    setPage(1);
    setHasMore(true);
    setLoading(Boolean(value.trim()));
    if (!value.trim()) {
      setActiveQuery('');
      loadPage(1, 'initial', '', true);
    }
  };
  const loadMore = () => { if (!requestLock.current && hasMore && !loading && !loadingMore) loadPage(page + 1); };
  const refresh = () => { if (!requestLock.current) loadPage(1, 'refresh'); };
  const retry = () => loadPage(items.length ? page + 1 : 1, items.length ? 'more' : 'initial', query.trim(), true);
  const renderProduct = useCallback(({ item }: { item: any }) => {
    const line = cartLines.find((entry) => entry.product.id === item.id && entry.product.name === item.name);
    return <ProductCard product={item} quantity={line?.quantity || 0} lineKey={line?.key} onAdd={addToCart} onDecrease={decreaseCart} />;
  }, [addToCart, cartLines, decreaseCart]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.headerTop}><View><Text style={styles.brand}>lemici</Text><Text style={styles.tagline}>Good food, close to home</Text></View><Pressable accessibilityRole="button" accessibilityLabel={`Cart, ${cartCount} items`} onPress={() => router.push('/cart')} style={styles.cart}><Ionicons name="cart-outline" size={20} color="#FFF" /><Text style={styles.cartCount}>{cartCount}</Text></Pressable></View>
        <View style={styles.welcome}><Text style={styles.eyebrow}>FRESH PICKS FOR YOU</Text><Text style={styles.title}>Your daily basket</Text><Text style={styles.subtitle}>Freshness delivered with a little joy.</Text></View>
      </View>
      <SafeAreaView style={styles.contentArea} edges={[]}>
      {isOffline ? <View style={styles.offlineBanner}><Ionicons name="cloud-offline-outline" size={17} color="#80541A" /><Text style={styles.offlineText}>{items.length ? 'You’re offline · Showing saved groceries' : 'You’re offline · No saved groceries available'}</Text></View> : null}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={20} color={GREEN} style={styles.searchIcon} />
        <TextInput value={query} onChangeText={changeQuery} placeholder="Search groceries…" placeholderTextColor="#8A968D" returnKeyType="search" style={styles.searchInput} accessibilityLabel="Search groceries" />
        {query.length > 0 ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => changeQuery('')} hitSlop={10} style={styles.clearButton}><Ionicons name="close-circle" size={20} color="#738178" /></Pressable> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {CATEGORY_CHIPS.map((category) => <Pressable key={category.name} onPress={() => setSelectedCategory(category.name)} style={[styles.chip, selectedCategory === category.name && styles.chipActive]}><Ionicons name={category.icon as any} size={15} color={selectedCategory === category.name ? '#FFF' : '#68776F'} /><Text style={[styles.chipLabel, selectedCategory === category.name && styles.chipLabelActive]}>{category.name}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.listHeading}><View><Text style={styles.sectionTitle}>Popular groceries</Text><Text style={styles.sectionHint}>Picked fresh, just for you</Text></View><Ionicons name="sparkles-outline" size={20} color="#79A88A" /></View>
      {loading && items.length === 0 ? <View style={styles.centerState}><ActivityIndicator size="large" color={GREEN} /><Text style={styles.stateText}>{query.trim() ? `Searching for “${query.trim()}”…` : 'Gathering fresh picks…'}</Text></View> : items.length === 0 && error ? (
        <View style={styles.centerState}><Ionicons name="alert-circle-outline" size={38} color="#A44E42" /><Text style={styles.stateTitle}>Couldn’t load groceries</Text><Text style={styles.stateText}>{error}</Text><Pressable style={styles.retryButton} onPress={retry}><Ionicons name="refresh" size={16} color="#FFF" /><Text style={styles.retryText}>Try again</Text></Pressable></View>
      ) : items.length === 0 ? <View style={styles.centerState}><Ionicons name={query.trim() ? 'search-outline' : 'basket-outline'} size={40} color="#78A685" /><Text style={styles.stateTitle}>{query.trim() ? 'No matching groceries' : 'Nothing here yet'}</Text><Text style={styles.stateText}>{query.trim() ? 'Try another search or clear it to browse everything.' : 'Pull down to check again.'}</Text></View> : (
        <FlatList
          data={selectedCategory === 'All' ? items : items.filter((item) => item.category === selectedCategory)} numColumns={2} keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          columnWrapperStyle={styles.columns} contentContainerStyle={styles.grid}
          onEndReached={query.trim() ? undefined : loadMore} onEndReachedThreshold={0.45}
          initialNumToRender={8} maxToRenderPerBatch={8} updateCellsBatchingPeriod={40} windowSize={7} removeClippedSubviews
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={GREEN} colors={[GREEN]} />}
          ListFooterComponent={loadingMore ? <View style={styles.footer}><ActivityIndicator color={GREEN} /><Text style={styles.footerText}>Loading more fresh finds…</Text></View> : error ? <View style={styles.footer}><Text style={styles.footerError}>{error}</Text><Pressable onPress={retry} style={styles.retryButton}><Text style={styles.retryText}>Retry loading</Text></Pressable></View> : !hasMore ? <Text style={styles.endText}>You’ve seen all the fresh picks ✨</Text> : undefined}
        />
      )}
      <SafeAreaView style={styles.bottomNav} edges={['bottom']}><Pressable style={styles.navItem}><Ionicons name="home" size={20} color={GREEN} /><Text style={styles.navActive}>Home</Text></Pressable><Pressable style={styles.navItem} onPress={() => setSelectedCategory('Fruits & Vegetables')}><Ionicons name="grid-outline" size={20} color="#8A968D" /><Text style={styles.navLabel}>Categories</Text></Pressable><Pressable style={styles.navItem} onPress={() => router.push('/cart')}><Ionicons name="bag-outline" size={20} color="#8A968D" /><Text style={styles.navLabel}>Cart</Text></Pressable></SafeAreaView>
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#176B45' }, contentArea: { flex: 1, backgroundColor: '#F7F8F4' }, bottomNav: { flexDirection: 'row', backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#E4EAE5', paddingTop: 9, justifyContent: 'space-around' }, navItem: { alignItems: 'center', gap: 3, minWidth: 65, minHeight: 43 }, navActive: { color: '#176B45', fontWeight: '700', fontSize: 10 }, navLabel: { color: '#68776F', fontSize: 10 },
  header: { backgroundColor: '#176B45', paddingHorizontal: 20, paddingTop: 13, paddingBottom: 19, borderBottomLeftRadius: 25, borderBottomRightRadius: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, brand: { color: '#FFF', fontSize: 25, fontWeight: '800', letterSpacing: -1 }, tagline: { color: '#D7F0DF', fontSize: 11, marginTop: 1 },
  cart: { backgroundColor: '#FFFFFF26', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 7 }, cartIcon: { fontSize: 17 }, cartCount: { color: '#FFF', fontSize: 14, fontWeight: '700' }, welcome: { marginTop: 22 }, eyebrow: { color: '#C6E8D1', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 }, title: { color: '#FFF', fontSize: 25, fontWeight: '800', marginTop: 5, letterSpacing: -0.5 }, subtitle: { color: '#E2F2E6', marginTop: 4, fontSize: 13 },
  searchWrap: { marginHorizontal: 18, marginTop: 14, height: 52, borderRadius: 17, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E4EAE5', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, shadowColor: '#153B27', shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 }, searchIcon: { marginRight: 9 }, searchInput: { flex: 1, color: '#172B22', fontSize: 14, paddingVertical: 0 }, clearButton: { width: 36, height: 40, alignItems: 'center', justifyContent: 'center' },
  offlineBanner: { backgroundColor: '#FFF0D8', paddingHorizontal: 18, paddingVertical: 9, marginHorizontal: 16, marginTop: 10, borderRadius: 10 }, offlineText: { color: '#80541A', fontWeight: '700', fontSize: 12 },
  listHeading: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, sectionTitle: { color: '#19372A', fontSize: 18, fontWeight: '800' }, sectionHint: { color: '#829087', fontSize: 12, marginTop: 3 }, leaf: { color: '#79A88A', fontSize: 23 },
  chipRow: { paddingHorizontal: 16, paddingVertical: 13, gap: 8 }, chip: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: '#E4EAE5', backgroundColor: '#FFF' }, chipActive: { backgroundColor: '#176B45', borderColor: '#176B45' }, chipLabel: { color: '#68776F', fontSize: 11, fontWeight: '600' }, chipLabelActive: { color: '#FFF' },
  grid: { paddingHorizontal: 14, paddingTop: 2, paddingBottom: 20 }, columns: { justifyContent: 'space-between' }, card: { width: '48.3%', backgroundColor: '#FFF', borderRadius: 18, marginBottom: 13, overflow: 'hidden', borderWidth: 1, borderColor: '#E4EAE5', shadowColor: '#172B22', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 }, imageBox: { height: 132, backgroundColor: '#F0F4EF', overflow: 'hidden' }, image: { width: '100%', height: '100%' }, imageSkeleton: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#EAF0EA', alignItems: 'center', justifyContent: 'center', gap: 8 }, skeletonCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#DCE6DE' }, skeletonLine: { width: '58%', height: 8, borderRadius: 4, backgroundColor: '#DCE6DE' }, skeletonLineShort: { width: '36%' }, imageFallback: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EDF5E9' }, fallbackText: { color: '#6D9779', fontSize: 11, fontWeight: '600', marginTop: 3 }, cardInfo: { padding: 12, minHeight: 172 }, category: { color: '#68776F', textTransform: 'uppercase', fontSize: 9, fontWeight: '800', letterSpacing: 0.65 }, productName: { color: '#172B22', fontSize: 14, fontWeight: '700', marginTop: 5, minHeight: 36 }, priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 }, price: { color: '#176B45', fontSize: 17, fontWeight: '800' }, rating: { color: '#68776F', fontSize: 11, fontWeight: '700' }, unit: { color: '#68776F', fontSize: 10, marginTop: 3 }, creditRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 }, photoCredit: { color: '#68776F', fontSize: 8 }, photoLink: { color: '#176B45', fontSize: 8, textDecorationLine: 'underline', maxWidth: 75 }, addButton: { backgroundColor: '#EAF5EE', minHeight: 40, borderRadius: 12, flexDirection: 'row', gap: 3, alignItems: 'center', justifyContent: 'center', marginTop: 11 }, quantityControl: { minHeight: 40, borderRadius: 12, backgroundColor: '#EAF5EE', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, paddingHorizontal: 5 }, quantityButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }, quantityValue: { color: '#176B45', fontWeight: '800', fontSize: 13 }, pressed: { opacity: 0.7 }, addText: { color: '#176B45', fontWeight: '700', fontSize: 11 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }, stateIcon: { fontSize: 40, marginBottom: 12 }, stateTitle: { color: '#23352A', fontSize: 18, fontWeight: '800', textAlign: 'center' }, stateText: { color: '#75847A', marginTop: 10, textAlign: 'center', fontSize: 13 }, retryButton: { backgroundColor: GREEN, borderRadius: 10, paddingHorizontal: 19, paddingVertical: 11, marginTop: 16 }, retryText: { color: '#FFF', fontWeight: '700', fontSize: 13 }, footer: { alignItems: 'center', paddingVertical: 16, gap: 8 }, footerText: { color: '#77877B', fontSize: 12 }, footerError: { color: '#9A483F', fontSize: 12, textAlign: 'center' }, endText: { textAlign: 'center', color: '#75847A', padding: 19, fontSize: 12 },
});
