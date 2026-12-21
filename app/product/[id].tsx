import { useState } from 'react';
import { Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useCartStore } from '../../src/store/cart';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categoryFallbackIcon } from '../../src/utils/categoryFallbackIcon';

const GREEN = '#18794E';

export default function ProductDetails() {
  const params = useLocalSearchParams<{ id?: string | string[]; name?: string | string[]; category?: string | string[]; price?: string | string[]; unit?: string | string[]; image?: string | string[]; rating?: string | string[]; photographer?: string | string[]; photographerUrl?: string | string[]; unsplashUrl?: string | string[] }>();
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const name = first(params.name)?.trim() || 'Fresh grocery item';
  const category = first(params.category)?.trim() || 'Grocery';
  const rawPrice = Number(first(params.price));
  const price = first(params.price) && Number.isFinite(rawPrice) && rawPrice >= 0 ? `$${rawPrice.toFixed(2)}` : 'Price unavailable';
  const unit = first(params.unit)?.trim() || 'unit not listed';
  const rawRating = Number(first(params.rating));
  const rating = Number.isFinite(rawRating) && rawRating >= 0 && rawRating <= 5 ? rawRating.toFixed(1) : 'Not rated';
  const image = first(params.image)?.trim();
  const photographer = first(params.photographer)?.trim();
  const [imageFailed, setImageFailed] = useState(false);
  const [added, setAdded] = useState(false);
  const addToCart = useCartStore((state) => state.add);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={19} color={GREEN} /><Text style={styles.backText}>Back to groceries</Text></Pressable>
        <View style={styles.hero}>
          {image && !imageFailed ? <Image source={{ uri: image }} style={styles.image} contentFit="cover" cachePolicy="memory-disk" transition={160} onError={() => setImageFailed(true)} /> : <View style={styles.fallback}><Ionicons name={categoryFallbackIcon(category)} size={62} color="#78A685" /><Text style={styles.fallbackText}>Fresh from the market</Text></View>}
        </View>
        <View style={styles.details}>
          <Text style={styles.category}>{category}</Text>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.rating}>★  {rating} <Text style={styles.ratingHint}>product rating</Text></Text>
          <Text style={styles.price}>{price}</Text>
          <Text style={styles.unit}>per {unit}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>About this product</Text>
          <Text style={styles.description}>{name} is a lovely everyday pick from our {category.toLowerCase()} collection. Carefully selected to bring fresh flavor to your table.</Text>
          {photographer ? <View style={styles.attribution}><Text style={styles.attributionText}>Photo by </Text><Text style={styles.attributionLink} onPress={() => Linking.openURL(`${first(params.photographerUrl)}?utm_source=lemici&utm_medium=referral`)}>{photographer}</Text><Text style={styles.attributionText}> on </Text><Text style={styles.attributionLink} onPress={() => Linking.openURL(`${first(params.unsplashUrl)}?utm_source=lemici&utm_medium=referral`)}>Unsplash</Text></View> : null}
          <Text style={styles.id}>Product ID: {first(params.id) || 'Unavailable'}</Text>
        </View>
      </ScrollView>
      <View style={styles.sticky}><Pressable accessibilityRole="button" onPress={() => { addToCart({ id: first(params.id) || 'unknown-product', name, category, price: first(params.price) && Number.isFinite(rawPrice) ? rawPrice : null, unit, image, rating: Number.isFinite(rawRating) ? rawRating : undefined }); setAdded(true); }} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}><Ionicons name={added ? 'checkmark' : 'add'} size={20} color="#FFF" /><Text style={styles.addText}>{added ? 'Added to Cart' : 'Add to Cart'}</Text><Text style={styles.addPrice}>{price}</Text></Pressable></View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8F4' }, content: { paddingBottom: 18 }, sticky: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#E4EAE5' },
  back: { marginHorizontal: 20, marginTop: 12, marginBottom: 12, alignSelf: 'flex-start', paddingVertical: 8 }, backText: { color: GREEN, fontSize: 15, fontWeight: '700' },
  hero: { height: 300, marginHorizontal: 16, backgroundColor: '#F0F4EF', borderRadius: 23, overflow: 'hidden' }, image: { width: '100%', height: '100%' }, fallback: { flex: 1, justifyContent: 'center', alignItems: 'center' }, fallbackIcon: { fontSize: 65 }, fallbackText: { marginTop: 8, color: '#6D9779', fontSize: 13, fontWeight: '600' },
  details: { margin: 16, marginTop: 19, padding: 20, backgroundColor: '#FFF', borderRadius: 21, borderWidth: 1, borderColor: '#E4EAE5' }, category: { color: '#35A66F', textTransform: 'uppercase', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 }, name: { color: '#172B22', fontSize: 27, fontWeight: '800', marginTop: 7 }, rating: { color: '#D29B24', fontSize: 14, fontWeight: '800', marginTop: 11 }, ratingHint: { color: '#68776F', fontSize: 12, fontWeight: '400' }, price: { color: '#176B45', fontSize: 27, fontWeight: '800', marginTop: 17 }, unit: { color: '#68776F', fontSize: 13, marginTop: 3 }, divider: { height: 1, backgroundColor: '#E4EAE5', marginVertical: 20 }, label: { color: '#172B22', fontSize: 15, fontWeight: '800' }, description: { color: '#68776F', fontSize: 14, lineHeight: 21, marginTop: 8 }, attribution: { flexDirection: 'row', marginTop: 14 }, attributionText: { color: '#68776F', fontSize: 11 }, attributionLink: { color: '#176B45', fontSize: 11, textDecorationLine: 'underline' }, addButton: { backgroundColor: '#176B45', minHeight: 54, borderRadius: 15, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, addPrice: { color: '#DDF3E5', fontWeight: '700', fontSize: 13, marginLeft: 8 }, pressed: { opacity: 0.8 }, addText: { color: '#FFF', fontWeight: '800', fontSize: 15 }, id: { color: '#A0AAA2', fontSize: 10, marginTop: 13, textAlign: 'center' },
});
