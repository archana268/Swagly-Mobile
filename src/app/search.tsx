import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Keyboard,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import ProductCard from "../components/ProductCard";
import ShopBottomNav from "../components/ShopBottomNav";
import { addToCart } from "../features/cart/cartSlice";
import { getHomeData } from "../services/api";
import { imageUrl, Product } from "../types/catalog";

const PINK = "#AE315C";

export default function Search() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const dispatch = useDispatch();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getHomeData();
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      console.error("Search API Error:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const searchTerm = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!searchTerm) return products;

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.category,
        product.short_description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [products, searchTerm]);

  const suggestions = useMemo(() => {
    if (!searchTerm) return [];
    return filtered.slice(0, 5);
  }, [filtered, searchTerm]);

  const saveRecentSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;

    setRecentSearches((previous) =>
      [
        cleaned,
        ...previous.filter(
          (item) => item.toLowerCase() !== cleaned.toLowerCase(),
        ),
      ].slice(0, 5),
    );
  };

  const openProduct = (product: Product) => {
    saveRecentSearch(query || product.name);
    Keyboard.dismiss();
    router.push(`/product/${product.slug}` as any);
  };

  const submitSearch = () => {
    saveRecentSearch(query);
    Keyboard.dismiss();
  };

  const addProduct = (product: Product) => {
    dispatch(
      addToCart({
        id: product.id,
        name: product.name,
        price: Number(product.discounted_price ?? product.price),
        image: imageUrl(product.image),
        quantity: 1,
      }),
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Search Beauty</Text>
        <Text style={styles.subtitle}>
          Find your favourite beauty essentials
        </Text>
      </View>

      <View style={styles.inputWrap}>
        <Ionicons name="search-outline" size={22} color={PINK} />

        <TextInput
          style={styles.input}
          placeholder="Search makeup, skincare and more"
          placeholderTextColor="#A69AA0"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search products"
        />

        {!!query && (
          <Pressable
            onPress={() => setQuery("")}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Ionicons name="close-circle" size={21} color="#B6A9AE" />
          </Pressable>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {!searchTerm && recentSearches.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>

              <Pressable onPress={() => setRecentSearches([])}>
                <Text style={styles.clearText}>Clear All</Text>
              </Pressable>
            </View>

            <View style={styles.chips}>
              {recentSearches.map((term) => (
                <Pressable
                  key={term}
                  style={styles.chip}
                  onPress={() => setQuery(term)}
                >
                  <Ionicons name="time-outline" size={15} color="#8F7782" />
                  <Text style={styles.chipText}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={PINK} size="large" />
            <Text style={styles.message}>Loading beauty products...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="cloud-offline-outline" size={44} color={PINK} />
            <Text style={styles.messageTitle}>Products unavailable</Text>
            <Text style={styles.message}>{error}</Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => void loadProducts()}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {!!searchTerm && suggestions.length > 0 && (
              <View style={styles.suggestionsSection}>
                <Text style={styles.sectionTitle}>Suggestions</Text>

                {suggestions.map((product) => (
                  <Pressable
                    key={String(product.id)}
                    style={styles.suggestion}
                    onPress={() => openProduct(product)}
                  >
                    <Ionicons name="search-outline" size={17} color="#A08C95" />

                    <Text style={styles.suggestionText} numberOfLines={1}>
                      {product.name}
                    </Text>

                    <Ionicons
                      name="arrow-forward-outline"
                      size={16}
                      color={PINK}
                    />
                  </Pressable>
                ))}
              </View>
            )}

            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>
                {searchTerm ? "Search Results" : "Explore Products"}
              </Text>

              <Text style={styles.resultCount}>
                {filtered.length}{" "}
                {filtered.length === 1 ? "product" : "products"}
              </Text>
            </View>

            {filtered.length > 0 ? (
              <View style={styles.grid}>
                {filtered.map((product) => (
                  <ProductCard
                    key={String(product.id)}
                    name={product.name}
                    image={imageUrl(product.image)}
                    price={String(product.price)}
                    discountedPrice={Number(
                      product.discounted_price ?? product.price,
                    )}
                    discountPercent={Number(product.discount_percent) || 0}
                    onPress={() => openProduct(product)}
                    onAdd={() => addProduct(product)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.center}>
                <Ionicons name="arrow-forward-outline" size={16} color={PINK} />

                <Text style={styles.messageTitle}>
                  {searchTerm
                    ? "No matching products"
                    : "No products available"}
                </Text>

                <Text style={styles.message}>
                  {searchTerm
                    ? "Try searching with a different keyword."
                    : "Products will appear here when available."}
                </Text>

                {!!searchTerm && (
                  <Pressable
                    style={styles.retryButton}
                    onPress={() => setQuery("")}
                  >
                    <Text style={styles.retryText}>Clear Search</Text>
                  </Pressable>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <ShopBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 19,
    paddingTop: 17,
    paddingBottom: 8,
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#30252B",
  },
  subtitle: {
    fontSize: 13,
    color: "#96858C",
    marginTop: 5,
  },
  inputWrap: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 15,
    paddingHorizontal: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9D6DD",
    borderRadius: 12,
    backgroundColor: "#FFF9FB",
    height: 52,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#342B30",
    height: "100%",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 30,
  },
  recentSection: {
    marginBottom: 23,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#30272C",
  },
  clearText: {
    color: PINK,
    fontSize: 12,
    fontWeight: "700",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FAF0F4",
  },
  chipText: {
    fontSize: 12,
    color: "#745864",
  },
  suggestionsSection: {
    marginBottom: 24,
  },
  suggestion: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F2E9ED",
    paddingVertical: 10,
  },
  suggestionText: {
    flex: 1,
    fontSize: 13,
    color: "#54464D",
  },
  resultCount: {
    color: "#9D8992",
    fontSize: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  center: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 65,
  },
  messageTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#393036",
    marginTop: 14,
  },
  message: {
    marginTop: 9,
    fontSize: 13,
    color: "#8C7D85",
    textAlign: "center",
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: PINK,
    borderRadius: 9,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 20,
  },
  retryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
