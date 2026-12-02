import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

import ShopBottomNav from "../components/ShopBottomNav";
import {
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
} from "../features/cart/cartSlice";
import type { RootState } from "../store/store";

const PINK = "#AE315C";
const money = (amount: number) => `₹${amount.toFixed(2)}`;

export default function CartScreen() {
  const items = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch();

  const { itemCount, subtotal } = useMemo(
    () => ({
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
    }),
    [items],
  );

  const confirmRemove = (id: number, name: string) => {
    Alert.alert("Remove product?", `Remove ${name} from your bag?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => dispatch(removeFromCart(id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bag</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </Text>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="bag-handle-outline" color={PINK} size={54} />
          </View>
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.emptySub}>
            Your next beauty favourite is waiting to be discovered.
          </Text>
          <Pressable
            style={styles.shopButton}
            onPress={() => router.push("/" as any)}
            accessibilityRole="button"
          >
            <Text style={styles.shopButtonText}>CONTINUE SHOPPING</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <Text style={styles.listHeading}>Your beauty picks</Text>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.pictureWrap}>
                  {item.image ? (
                    <Image
                      source={{
                        uri: item.image.replace(/^http:\/\//i, "https://"),
                      }}
                      style={styles.image}
                      resizeMode="contain"
                    />
                  ) : (
                    <Ionicons name="image-outline" size={30} color="#B69CAA" />
                  )}
                </View>
                <View style={styles.details}>
                  <Text style={styles.name} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.unitPrice}>{money(item.price)} each</Text>
                  <Text style={styles.lineTotal}>
                    {money(item.price * item.quantity)}
                  </Text>
                  <View style={styles.actions}>
                    <View style={styles.quantityControl}>
                      <Pressable
                        style={styles.quantityButton}
                        onPress={() => dispatch(decreaseQuantity(item.id))}
                        accessibilityRole="button"
                        accessibilityLabel={`Decrease quantity of ${item.name}`}
                        disabled={item.quantity <= 1}
                      >
                        <Ionicons
                          name="remove"
                          size={16}
                          color={item.quantity <= 1 ? "#BEB3B8" : PINK}
                        />
                      </Pressable>
                      <Text style={styles.quantityText}>{item.quantity}</Text>
                      <Pressable
                        style={styles.quantityButton}
                        onPress={() => dispatch(increaseQuantity(item.id))}
                        accessibilityRole="button"
                        accessibilityLabel={`Increase quantity of ${item.name}`}
                      >
                        <Ionicons name="add" size={16} color={PINK} />
                      </Pressable>
                    </View>
                    <Pressable
                      onPress={() => confirmRemove(item.id, item.name)}
                      style={styles.removeButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${item.name}`}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#99848C"
                      />
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
          />

          <View style={styles.summary}>
            <Text style={styles.summaryHeading}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
              </Text>
              <Text style={styles.summaryValue}>{money(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.pendingText}>Calculated at checkout</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{money(subtotal)}</Text>
            </View>
            <Text style={styles.note}>
              Final shipping, discounts and taxes will be confirmed when
              checkout is available.
            </Text>
            <Pressable
              style={styles.checkoutDisabled}
              onPress={() => router.push("/checkout" as any)}
              accessibilityRole="button"
            >
              <Ionicons
                name="arrow-forward-outline"
                size={17}
                color="#FFFFFF"
              />
              <Text style={styles.checkoutText}>CONTINUE TO CHECKOUT</Text>
            </Pressable>
          </View>
        </>
      )}

      <ShopBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    height: 67,
    paddingHorizontal: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderColor: "#F2E7EB",
  },
  title: { fontSize: 25, fontWeight: "800", color: "#342930" },
  countPill: {
    backgroundColor: "#F9EBF0",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  countText: { color: PINK, fontSize: 12, fontWeight: "700" },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  listHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8A7580",
    marginTop: 20,
    marginBottom: 13,
  },
  card: {
    flexDirection: "row",
    padding: 11,
    borderWidth: 1,
    borderColor: "#F0E5E9",
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: "#FFFDFE",
  },
  pictureWrap: {
    width: 104,
    height: 122,
    backgroundColor: "#FAF6F8",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  details: {
    flex: 1,
    marginLeft: 13,
    justifyContent: "space-between",
    minWidth: 0,
  },
  name: { fontSize: 14, fontWeight: "700", color: "#332930", lineHeight: 20 },
  unitPrice: { fontSize: 12, color: "#93838A", marginTop: 5 },
  lineTotal: { fontSize: 17, fontWeight: "800", color: PINK, marginTop: 4 },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9CED8",
    borderRadius: 8,
    overflow: "hidden",
  },
  quantityButton: {
    width: 32,
    height: 31,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF9FB",
  },
  quantityText: {
    minWidth: 33,
    fontSize: 14,
    color: "#352A30",
    textAlign: "center",
    fontWeight: "700",
  },
  removeButton: { padding: 7 },
  summary: {
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderTopWidth: 1,
    borderTopColor: "#F2E7EB",
  },
  summaryHeading: {
    fontSize: 16,
    fontWeight: "800",
    color: "#342930",
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
    gap: 8,
  },
  summaryLabel: { color: "#6D5F66", fontSize: 13 },
  summaryValue: { color: "#342930", fontWeight: "700", fontSize: 14 },
  pendingText: { color: "#9A8790", fontSize: 11 },
  totalRow: {
    borderTopWidth: 1,
    borderColor: "#F1E6EB",
    marginTop: 5,
    paddingTop: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  totalLabel: { fontSize: 15, color: "#342930", fontWeight: "700" },
  totalValue: { fontSize: 21, fontWeight: "800", color: "#2D2329" },
  note: { fontSize: 11, color: "#9A8C93", lineHeight: 16, marginTop: 10 },
  checkoutDisabled: {
    backgroundColor: "#C8A3B0",
    borderRadius: 9,
    marginTop: 14,
    paddingVertical: 15,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkoutText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
    letterSpacing: 0.4,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  emptyIcon: {
    height: 104,
    width: 104,
    borderRadius: 52,
    backgroundColor: "#FAEFF3",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#30262B",
    marginTop: 19,
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 21,
    color: "#8D7F85",
    marginTop: 8,
    textAlign: "center",
  },
  shopButton: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: PINK,
    marginTop: 24,
  },
  shopButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
});
