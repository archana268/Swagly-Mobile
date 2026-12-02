import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import { addToCart } from "../../features/cart/cartSlice";
import { getProductDetails } from "../../services/api";

const PINK = "#AE315C";

type ProductImage = {
  image_path: string;
};

type Swatch = {
  id: number;
  product_id: number;
  product_image: string;
  picture: string;
  name: string;
};

type ProductDetails = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string | number;
  image: string;
  category_id: number;
  discount_percent: number;
  discounted_price: number | string;
  images: ProductImage[];
  swatches: Swatch[];
};

const imageUrl = (value?: string | null) =>
  value?.replace(/^http:\/\//i, "https://") || "";

const formatPrice = (value: number) => `₹${value.toFixed(2)}`;

const cleanDescription = (value?: string | null) =>
  (value || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

export default function ProductDetailsScreen() {
  const { slug } = useLocalSearchParams<{
    slug: string;
  }>();

  const { width } = useWindowDimensions();
  const galleryWidth = Math.max(1, width);

  const dispatch = useDispatch();
  const galleryRef = useRef<React.ElementRef<typeof ScrollView>>(null);

  const [product, setProduct] = useState<ProductDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [selectedSwatch, setSelectedSwatch] = useState<number | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!slug) {
      setError("Product information is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data: ProductDetails = await getProductDetails(String(slug));

      if (!data || !data.id) {
        throw new Error("Invalid product response");
      }

      setProduct(data);

      const firstImage =
        data.images?.find((item) => !!item.image_path)?.image_path ||
        data.image;

      setSelectedImage(imageUrl(firstImage));
      setActiveImageIndex(0);
      setSelectedSwatch(null);
      setQuantity(1);
    } catch (err) {
      console.error("Product Details Error:", err);
      setError("Unable to load product details.");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void fetchProduct();
  }, [fetchProduct]);

  const galleryImages = useMemo(() => {
    if (!product) return [];

    const images = [
      ...(product.images || []).map((item) => imageUrl(item.image_path)),
      imageUrl(product.image),
    ].filter(Boolean);

    return [...new Set(images)];
  }, [product]);

  const displayImages = useMemo(() => {
    if (selectedImage && !galleryImages.includes(selectedImage)) {
      return [selectedImage, ...galleryImages];
    }

    return galleryImages;
  }, [galleryImages, selectedImage]);

  const selectGalleryImage = (index: number) => {
    const uri = displayImages[index];
    if (!uri) return;

    setSelectedImage(uri);
    setActiveImageIndex(index);

    galleryRef.current?.scrollTo({
      x: index * galleryWidth,
      animated: true,
    });
  };

  const selectSwatch = (swatch: Swatch) => {
    setSelectedSwatch(swatch.id);

    const shadeImage = imageUrl(swatch.product_image);

    if (shadeImage) {
      const existingIndex = galleryImages.indexOf(shadeImage);

      setSelectedImage(shadeImage);
      setActiveImageIndex(existingIndex >= 0 ? existingIndex : 0);

      galleryRef.current?.scrollTo({
        x: (existingIndex >= 0 ? existingIndex : 0) * galleryWidth,
        animated: true,
      });
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={PINK} />
        <Text style={styles.loadingText}>Loading product...</Text>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.center}>
        <Ionicons name="alert-circle-outline" size={46} color={PINK} />
        <Text style={styles.errorTitle}>Product unavailable</Text>
        <Text style={styles.errorText}>{error || "Product not found."}</Text>
        <Pressable
          style={styles.retryButton}
          onPress={() => void fetchProduct()}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} style={styles.backLink}>
          <Text style={styles.backText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const originalPrice = Number(product.price) || 0;

  const sellingPrice =
    Number(product.discounted_price ?? product.price) || originalPrice;

  const discount = Number(product.discount_percent) || 0;
  const totalPrice = sellingPrice * quantity;

  const addProductToCart = () => {
    dispatch(
      addToCart({
        id: product.id,
        name: product.name,
        price: sellingPrice,
        image: selectedImage || imageUrl(product.image),
        quantity,
      }),
    );

    router.push("/cart" as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back">
          <Ionicons name="arrow-back-outline" size={26} color="#30262C" />
        </Pressable>

        <Text style={styles.headerTitle}>Product Details</Text>

        <Pressable
          onPress={() => router.push("/cart" as any)}
          accessibilityLabel="Open shopping cart"
        >
          <Ionicons name="bag-handle-outline" size={26} color="#30262C" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.galleryContainer}>
          {displayImages.length > 0 ? (
            <ScrollView
              key={selectedSwatch ?? "default"}
              ref={galleryRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / galleryWidth,
                );

                const safeIndex = Math.max(
                  0,
                  Math.min(index, displayImages.length - 1),
                );

                setActiveImageIndex(safeIndex);
                setSelectedImage(displayImages[safeIndex] || "");
              }}
            >
              {displayImages.map((uri, index) => (
                <View
                  key={`${uri}-${index}`}
                  style={[styles.gallerySlide, { width: galleryWidth }]}
                >
                  <Image
                    source={{ uri }}
                    style={styles.mainImage}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="image-outline" size={55} color="#CBAAB6" />
            </View>
          )}

          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>{discount}% OFF</Text>
            </View>
          )}

          {displayImages.length > 1 && (
            <View style={styles.galleryCounter}>
              <Text style={styles.galleryCounterText}>
                {activeImageIndex + 1}/{displayImages.length}
              </Text>
            </View>
          )}
        </View>

        {displayImages.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailList}
          >
            {displayImages.map((uri, index) => (
              <Pressable
                key={`${uri}-${index}`}
                onPress={() => selectGalleryImage(index)}
                style={[
                  styles.thumbnailContainer,
                  activeImageIndex === index && styles.selectedThumbnail,
                ]}
              >
                <Image
                  source={{ uri }}
                  style={styles.thumbnail}
                  resizeMode="contain"
                />
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.content}>
          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.sellingPrice}>{formatPrice(sellingPrice)}</Text>

            {discount > 0 && (
              <>
                <Text style={styles.originalPrice}>
                  {formatPrice(originalPrice)}
                </Text>

                <Text style={styles.discountText}>{discount}% OFF</Text>
              </>
            )}
          </View>

          <Text style={styles.taxNote}>Inclusive of applicable taxes</Text>

          {(product.swatches?.length ?? 0) > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose Shade</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.swatchList}
              >
                {product.swatches.map((swatch) => {
                  const isSelected = selectedSwatch === swatch.id;

                  return (
                    <Pressable
                      key={String(swatch.id)}
                      onPress={() => selectSwatch(swatch)}
                      style={[
                        styles.swatchCard,
                        isSelected && styles.selectedSwatch,
                      ]}
                    >
                      <View style={styles.swatchImageWrap}>
                        {swatch.picture ? (
                          <Image
                            source={{
                              uri: imageUrl(swatch.picture),
                            }}
                            style={styles.swatchImage}
                            resizeMode="cover"
                          />
                        ) : (
                          <Ionicons
                            name="color-palette-outline"
                            size={26}
                            color="#A78090"
                          />
                        )}
                      </View>

                      <Text style={styles.swatchName} numberOfLines={2}>
                        {swatch.name}
                      </Text>

                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={17}
                          color={PINK}
                          style={styles.swatchCheck}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>

              {selectedSwatch !== null && (
                <Text style={styles.selectedShadeText}>
                  Selected:{" "}
                  {
                    product.swatches.find((item) => item.id === selectedSwatch)
                      ?.name
                  }
                </Text>
              )}
            </View>
          )}

          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Quantity</Text>

            <View style={styles.quantityControl}>
              <Pressable
                accessibilityLabel="Decrease quantity"
                onPress={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                style={styles.quantityButton}
              >
                <Ionicons
                  name="remove"
                  size={20}
                  color={quantity === 1 ? "#BEB5B9" : PINK}
                />
              </Pressable>

              <Text style={styles.quantityValue}>{quantity}</Text>

              <Pressable
                accessibilityLabel="Increase quantity"
                onPress={() =>
                  setQuantity((current) => Math.min(99, current + 1))
                }
                style={styles.quantityButton}
              >
                <Ionicons name="add" size={20} color={PINK} />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>

            <Text style={styles.description}>
              {cleanDescription(product.description) ||
                "Product description is not available."}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.buyBar}>
        <View style={styles.totalWrap}>
          <Text style={styles.buyLabel}>TOTAL PRICE</Text>
          <Text style={styles.buyPrice}>{formatPrice(totalPrice)}</Text>
          <Text style={styles.quantitySummary}>
            {quantity} {quantity === 1 ? "item" : "items"}
          </Text>
        </View>

        <Pressable style={styles.buyButton} onPress={addProductToCart}>
          <Ionicons name="bag-add-outline" size={21} color="#FFFFFF" />
          <Text style={styles.buyText}>ADD TO CART</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  center: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  loadingText: {
    fontSize: 14,
    color: "#8C7B83",
    marginTop: 15,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#342930",
    marginTop: 14,
  },
  errorText: {
    marginTop: 8,
    fontSize: 14,
    color: "#83747B",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: PINK,
    borderRadius: 9,
    paddingHorizontal: 30,
    paddingVertical: 13,
    marginTop: 22,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  backLink: {
    padding: 15,
  },
  backText: {
    color: PINK,
    fontWeight: "600",
  },
  header: {
    height: 60,
    paddingHorizontal: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F1E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#30262C",
  },
  scrollContent: {
    paddingBottom: 28,
  },
  galleryContainer: {
    backgroundColor: "#FAF8F8",
    height: 365,
    position: "relative",
  },
  gallerySlide: {
    height: 365,
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
  },
  mainImage: {
    width: "100%",
    height: "100%",
  },
  noImage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  discountBadge: {
    position: "absolute",
    top: 18,
    left: 18,
    backgroundColor: PINK,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
  },
  discountBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  galleryCounter: {
    position: "absolute",
    bottom: 15,
    right: 18,
    backgroundColor: "#FFFFFFE8",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  galleryCounterText: {
    fontSize: 12,
    color: "#534750",
    fontWeight: "600",
  },
  thumbnailList: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    gap: 10,
  },
  thumbnailContainer: {
    width: 68,
    height: 68,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#EADFE4",
    overflow: "hidden",
    backgroundColor: "#FFF",
    padding: 3,
  },
  selectedThumbnail: {
    borderColor: PINK,
    borderWidth: 2,
  },
  thumbnail: {
    width: "100%",
    height: "100%",
    borderRadius: 5,
  },
  content: {
    paddingHorizontal: 19,
    paddingTop: 16,
  },
  productName: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: "800",
    color: "#30272D",
  },
  priceRow: {
    marginTop: 13,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  sellingPrice: {
    fontSize: 24,
    fontWeight: "800",
    color: "#30272D",
  },
  originalPrice: {
    fontSize: 15,
    color: "#999096",
    textDecorationLine: "line-through",
  },
  discountText: {
    fontSize: 14,
    color: PINK,
    fontWeight: "700",
  },
  taxNote: {
    color: "#9B8C93",
    fontSize: 11,
    marginTop: 4,
  },
  section: {
    marginTop: 25,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#F3EAF0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342930",
    marginBottom: 15,
  },
  swatchList: {
    gap: 12,
    paddingBottom: 5,
  },
  swatchCard: {
    width: 91,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#EAE0E4",
    padding: 7,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  selectedSwatch: {
    borderColor: PINK,
    borderWidth: 2,
    backgroundColor: "#FFF7FA",
  },
  swatchImageWrap: {
    width: 57,
    height: 57,
    borderRadius: 29,
    backgroundColor: "#F7E9EE",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  swatchImage: {
    width: "100%",
    height: "100%",
  },
  swatchName: {
    fontSize: 11,
    color: "#4F4048",
    textAlign: "center",
    marginTop: 8,
    minHeight: 30,
  },
  swatchCheck: {
    position: "absolute",
    right: 3,
    top: 3,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  selectedShadeText: {
    marginTop: 10,
    color: PINK,
    fontSize: 12,
    fontWeight: "600",
  },
  quantitySection: {
    marginTop: 25,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "#F3EAF0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ECDDE3",
    borderRadius: 9,
    overflow: "hidden",
  },
  quantityButton: {
    width: 42,
    height: 39,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF8FA",
  },
  quantityValue: {
    minWidth: 40,
    fontSize: 16,
    fontWeight: "700",
    color: "#342930",
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    lineHeight: 23,
    color: "#695B62",
  },
  buyBar: {
    borderTopWidth: 1,
    borderTopColor: "#EFE4E8",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 17,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  totalWrap: {
    flexShrink: 1,
  },
  buyLabel: {
    color: "#A09199",
    fontWeight: "700",
    fontSize: 10,
    letterSpacing: 0.5,
  },
  buyPrice: {
    fontSize: 21,
    fontWeight: "800",
    color: "#30272D",
    marginTop: 2,
  },
  quantitySummary: {
    fontSize: 11,
    color: "#9B8B93",
    marginTop: 1,
  },
  buyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PINK,
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 8,
  },
  buyText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
