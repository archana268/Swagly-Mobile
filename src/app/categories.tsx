
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ShopBottomNav from '../components/ShopBottomNav';
import { getHomeData } from '../services/api';
import { Category, imageUrl } from '../types/catalog';

const PINK = '#AE315C';
const HORIZONTAL_PADDING = 16;
const CARD_GAP = 10;

export default function Categories() {
  const { width } = useWindowDimensions();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cardWidth =
    (width - HORIZONTAL_PADDING * 2 - CARD_GAP * 2) / 3;

  const loadCategories = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const data = await getHomeData();

      setCategories(
        Array.isArray(data.categories) ? data.categories : []
      );
    } catch (err) {
      console.error('Categories API Error:', err);
      setError('Unable to load categories. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const openCategory = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: {
        id: String(category.id),
        name: category.name,
      },
    } as any);
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top', 'bottom']}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>swagly</Text>
          <Text style={styles.brandTag}>BEAUTY & YOU</Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search products"
            onPress={() => router.push('/search' as any)}
          >
            <Ionicons
              name="search-outline"
              size={25}
              color="#332B30"
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open cart"
            onPress={() => router.push('/cart' as any)}
          >
            <Ionicons
              name="bag-handle-outline"
              size={25}
              color="#332B30"
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadCategories(true)}
            tintColor={PINK}
            colors={[PINK]}
          />
        }
      >
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>
            EXPLORE SWAGLY
          </Text>

          <Text style={styles.title}>
            Shop by Category
          </Text>

          <Text style={styles.subtitle}>
            Discover beauty essentials made for you.
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Explore Categories
          </Text>

          {!loading && !error && (
            <Text style={styles.count}>
              {categories.length}{' '}
              {categories.length === 1 ? 'category' : 'categories'}
            </Text>
          )}
        </View>

        {loading ? (
          <View style={styles.grid}>
            {Array.from({ length: 3 }).map((_, index) => (
              <View
                key={index}
                style={[styles.card, { width: cardWidth }]}
              >
                <View style={styles.placeholderImage}>
                  <ActivityIndicator
                    size="small"
                    color="#D6A0B3"
                  />
                </View>
                <View style={styles.placeholderText} />
              </View>
            ))}
          </View>
        ) : error ? (
          <View style={styles.messageContainer}>
            <Ionicons
              name="cloud-offline-outline"
              size={38}
              color={PINK}
            />

            <Text style={styles.messageTitle}>
              Categories unavailable
            </Text>

            <Text style={styles.messageText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => void loadCategories()}
            >
              <Text style={styles.retryText}>
                Try Again
              </Text>
            </Pressable>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.messageContainer}>
            <Ionicons
              name="grid-outline"
              size={40}
              color="#A58B94"
            />

            <Text style={styles.messageTitle}>
              No categories available
            </Text>

            <Text style={styles.messageText}>
              New beauty collections will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {categories.map((category) => (
              <Pressable
                key={String(category.id)}
                style={[
                  styles.card,
                  { width: cardWidth },
                ]}
                onPress={() => openCategory(category)}
                accessibilityRole="button"
                accessibilityLabel={`Shop ${category.name}`}
              >
                <View style={styles.imageContainer}>
                  {category.image ? (
                    <Image
                      source={{
                        uri: imageUrl(category.image),
                      }}
                      style={styles.categoryImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.categoryInitial}>
                      {category.name?.charAt(0) || '?'}
                    </Text>
                  )}
                </View>

                <Text
                  style={styles.categoryName}
                  numberOfLines={2}
                >
                  {category.name}
                </Text>

                <View style={styles.shopRow}>
                  <Text style={styles.shopText}>Explore</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={12}
                    color={PINK}
                  />
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <ShopBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: 66,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F3E8EC',
    backgroundColor: '#FFFFFF',
  },
  brand: {
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: PINK,
  },
  brandTag: {
    fontSize: 8,
    color: '#8D6573',
    letterSpacing: 2,
    marginTop: -4,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  intro: {
    backgroundColor: '#FAEFF3',
    paddingHorizontal: 20,
    paddingVertical: 26,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: PINK,
    letterSpacing: 2,
    marginBottom: 9,
  },
  title: {
    fontSize: 27,
    fontWeight: '800',
    color: '#422530',
  },
  subtitle: {
    fontSize: 13,
    color: '#876775',
    marginTop: 7,
  },
  sectionHeader: {
    paddingHorizontal: 17,
    marginTop: 25,
    marginBottom: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#30282C',
  },
  count: {
    fontSize: 12,
    color: '#9B7885',
  },
  grid: {
    paddingHorizontal: HORIZONTAL_PADDING,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    alignItems: 'flex-start',
  },
  card: {
    backgroundColor: '#FFF9FB',
    borderRadius: 14,
    padding: 7,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F5E8ED',
    paddingBottom: 13,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#F4DFE6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: PINK,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3D3035',
    textAlign: 'center',
    marginTop: 11,
    minHeight: 30,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 3,
  },
  shopText: {
    fontSize: 10,
    fontWeight: '700',
    color: PINK,
  },
  placeholderImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: '#F5E4EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    marginTop: 12,
    width: '75%',
    height: 12,
    backgroundColor: '#F1DFE5',
    borderRadius: 6,
  },
  messageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 65,
  },
  messageTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#352B30',
    marginTop: 14,
  },
  messageText: {
    fontSize: 13,
    color: '#8A7B81',
    textAlign: 'center',
    marginTop: 8,
  },
  retryButton: {
    backgroundColor: PINK,
    paddingHorizontal: 23,
    paddingVertical: 12,
    borderRadius: 9,
    marginTop: 20,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
