import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

import ProductCard from '../../components/ProductCard';
import { addToCart } from '../../features/cart/cartSlice';
import { getCategoryProducts } from '../../services/api';
import { imageUrl, type Product } from '../../types/catalog';

const PINK = '#AE315C';
type SortOption = 'default' | 'priceLow' | 'priceHigh' | 'name';

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Recommended' },
  { value: 'priceLow', label: 'Price: Low to High' },
  { value: 'priceHigh', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
];

const sellingPrice = (product: Product) =>
  Number(product.discounted_price ?? product.price);

export default function CategoryListing() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const dispatch = useDispatch();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<SortOption>('default');
  const [sortOpen, setSortOpen] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      // Retain the existing API and its supported response formats.
      const result = await getCategoryProducts(String(id));
      const list: Product[] = Array.isArray(result)
        ? result
        : Array.isArray(result?.products)
          ? result.products
          : Array.isArray(result?.data?.products)
            ? result.data.products
            : Array.isArray(result?.data)
              ? result.data
              : [];
      setProducts(list);
    } catch (err) {
      console.error('Category product API error:', err);
      setError('Unable to load category products. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    setProducts([]);
    setSort('default');
    setSortOpen(false);
    void load();
  }, [load]);

  const visibleProducts = useMemo(() => {
    const items = [...products];
    switch (sort) {
      case 'priceLow':
        return items.sort((a, b) => sellingPrice(a) - sellingPrice(b));
      case 'priceHigh':
        return items.sort((a, b) => sellingPrice(b) - sellingPrice(a));
      case 'name':
        return items.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return items;
    }
  }, [products, sort]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.headerButton}
        >
          <Ionicons name="arrow-back" size={24} color="#31282D" />
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>
          {name || 'Products'}
        </Text>
        <Pressable
          onPress={() => router.push('/cart' as any)}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          style={styles.headerButton}
        >
          <Ionicons name="bag-handle-outline" size={24} color="#31282D" />
        </Pressable>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.toolbarText}>
          <Text style={styles.count}>
            {loading ? 'Loading products…' : `${visibleProducts.length} products shown`}
          </Text>
          <Text style={styles.caption}>Browse your beauty picks</Text>
        </View>
        <Pressable
          style={styles.sortButton}
          onPress={() => setSortOpen(open => !open)}
          disabled={loading || !!error || products.length === 0}
          accessibilityRole="button"
          accessibilityLabel="Sort products"
        >
          <Ionicons name="swap-vertical-outline" size={17} color={PINK} />
          <Text style={styles.sortButtonText}>Sort</Text>
          <Ionicons name={sortOpen ? 'chevron-up' : 'chevron-down'} size={14} color={PINK} />
        </Pressable>
      </View>

      {sortOpen && !loading && !error && (
        <View style={styles.sortMenu}>
          {sortOptions.map(option => (
            <Pressable
              key={option.value}
              style={styles.sortItem}
              accessibilityRole="button"
              accessibilityState={{ selected: sort === option.value }}
              onPress={() => {
                setSort(option.value);
                setSortOpen(false);
              }}
            >
              <Text style={[styles.sortItemText, sort === option.value && styles.selectedText]}>
                {option.label}
              </Text>
              {sort === option.value && <Ionicons name="checkmark" size={18} color={PINK} />}
            </Pressable>
          ))}
        </View>
      )}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void load(true)}
            tintColor={PINK}
            colors={[PINK]}
          />
        }
      >
        {loading ? (
          <View style={styles.message}>
            <ActivityIndicator color={PINK} size="large" />
            <Text style={styles.messageText}>Loading beauty products…</Text>
          </View>
        ) : error ? (
          <View style={styles.message}>
            <Ionicons name="cloud-offline-outline" size={36} color={PINK} />
            <Text style={styles.messageText}>{error}</Text>
            <Pressable style={styles.retryButton} onPress={() => void load()}>
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : visibleProducts.length === 0 ? (
          <View style={styles.message}>
            <Ionicons name="bag-outline" size={36} color="#A78B95" />
            <Text style={styles.messageText}>No products found in this category.</Text>
          </View>
        ) : (
          visibleProducts.map(p => (
            <ProductCard
              key={String(p.id)}
              name={p.name}
              image={imageUrl(p.image)}
              price={String(p.price)}
              discountedPrice={sellingPrice(p)}
              discountPercent={Number(p.discount_percent) || 0}
              onPress={() => router.push(`/product/${p.slug}` as any)}
              onAdd={() => dispatch(addToCart({
                id: p.id,
                name: p.name,
                price: sellingPrice(p),
                image: imageUrl(p.image),
                quantity: 1,
              }))}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF' },
  header: {
    height: 59, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 12,
    borderBottomWidth: 1, borderBottomColor: '#F2E6EA',
  },
  headerButton: { width: 38, height: 42, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 19, fontWeight: '800', color: '#31282D', maxWidth: '70%' },
  toolbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: '#F5EBEF',
  },
  toolbarText: { flex: 1 },
  count: { fontSize: 13, fontWeight: '700', color: '#332B30' },
  caption: { fontSize: 11, marginTop: 3, color: '#97888E' },
  sortButton: {
    borderColor: '#EBCFD9', borderWidth: 1, borderRadius: 8,
    flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 11,
    paddingVertical: 9, backgroundColor: '#FFF8FA',
  },
  sortButtonText: { fontSize: 12, fontWeight: '700', color: PINK },
  sortMenu: {
    paddingHorizontal: 17, paddingVertical: 5, backgroundColor: '#FFF9FB',
    borderBottomWidth: 1, borderBottomColor: '#F1DFE5',
  },
  sortItem: {
    minHeight: 44, flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0E0E6',
  },
  sortItemText: { fontSize: 13, color: '#47393F' },
  selectedText: { fontWeight: '700', color: PINK },
  scroll: { flex: 1 },
  grid: {
    padding: 13, paddingBottom: 28, flexDirection: 'row',
    justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, flexGrow: 1,
  },
  message: {
    width: '100%', paddingTop: 62, paddingHorizontal: 20,
    alignItems: 'center', gap: 14,
  },
  messageText: { textAlign: 'center', color: '#786C72', fontSize: 13 },
  retryButton: { backgroundColor: PINK, borderRadius: 8, paddingHorizontal: 22, paddingVertical: 11 },
  retryText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
});
