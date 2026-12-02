import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PINK = "#AE315C";

export default function AccountInfo() {
  const { section } = useLocalSearchParams<{
    section?: string;
  }>();

  const isOrders = section === "orders";

  const title = isOrders ? "My Orders" : "My Addresses";

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back">
          <Ionicons name="arrow-back-outline" size={25} color="#352B30" />
        </Pressable>

        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 25 }} />
      </View>

      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Ionicons
            name={isOrders ? "receipt-outline" : "location-outline"}
            size={43}
            color={PINK}
          />
        </View>

        <Text style={styles.title}>
          {isOrders ? "Your Orders" : "Your Addresses"}
        </Text>

        <Text style={styles.description}>
          {isOrders
            ? "You will be able to view and track your orders here once customer account services are available."
            : "You will be able to save and manage your delivery addresses here once customer account services are available."}
        </Text>

        <View style={styles.comingSoon}>
          <Text style={styles.comingSoonText}>COMING SOON</Text>
        </View>

        <Pressable
          style={styles.button}
          onPress={() => router.push("/" as any)}
        >
          <Text style={styles.buttonText}>CONTINUE SHOPPING</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 60,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F2E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#352B30",
  },
  body: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  iconCircle: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: "#FBEAF0",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#352831",
    marginTop: 22,
  },
  description: {
    fontSize: 14,
    color: "#8B7B83",
    textAlign: "center",
    lineHeight: 23,
    marginTop: 12,
  },
  comingSoon: {
    backgroundColor: "#FAEDF2",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 20,
  },
  comingSoonText: {
    fontSize: 11,
    fontWeight: "800",
    color: PINK,
    letterSpacing: 1,
  },
  button: {
    marginTop: 29,
    backgroundColor: PINK,
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 9,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
