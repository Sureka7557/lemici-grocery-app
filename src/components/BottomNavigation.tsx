import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PoppinsText as Text } from './PoppinsText';

type Tab = 'home' | 'categories' | 'cart';
const GREEN = '#18794E';
const TABS: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap; route: '/' | '/categories' | '/cart' }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home', route: '/' },
  { key: 'categories', label: 'Categories', icon: 'grid-outline', activeIcon: 'grid', route: '/categories' },
  { key: 'cart', label: 'Cart', icon: 'bag-outline', activeIcon: 'bag', route: '/cart' },
];

export function BottomNavigation({ active }: { active: Tab }) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.safeArea}>
      <View style={styles.row}>
        {TABS.map((tab) => {
          const selected = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.label}
              onPress={() => { if (!selected) router.replace(tab.route); }}
              style={({ pressed }) => [styles.item, selected && styles.itemActive, pressed && styles.pressed]}
              hitSlop={4}
            >
              <Ionicons name={selected ? tab.activeIcon : tab.icon} size={21} color={selected ? GREEN : '#8A968D'} />
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={selected ? styles.labelActive : styles.label}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#FFF', borderTopWidth: 1, borderColor: '#E4EAE5' },
  row: { flexDirection: 'row', backgroundColor: '#FFF', paddingTop: 7, paddingHorizontal: 10 },
  item: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 13 },
  itemActive: { backgroundColor: '#F0F7F1' },
  label: { color: '#68776F', fontWeight: '500', fontSize: 10, textAlign: 'center' },
  labelActive: { color: GREEN, fontWeight: '600', fontSize: 10, textAlign: 'center' },
  pressed: { opacity: 0.72 },
});
