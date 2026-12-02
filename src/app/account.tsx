import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ShopBottomNav from "../components/ShopBottomNav";

const PINK = "#AE315C";

type AccountIcon = React.ComponentProps<typeof Ionicons>["name"];

function AccountRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: AccountIcon;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={21} color={PINK} />
      </View>

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={19} color="#B5A6AD" />
    </Pressable>
  );
}

export default function Account() {
  const openAuth = (mode: string) => {
    router.push({
      pathname: "/auth",
      params: { mode },
    } as any);
  };

  const openSection = (section: string) => {
    router.push({
      pathname: "/account-info",
      params: { section },
    } as any);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Account</Text>
        <Ionicons name="person-circle-outline" size={26} color={PINK} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeCard}>
          <View style={styles.avatar}>
            <Ionicons name="person-outline" size={35} color={PINK} />
          </View>

          <Text style={styles.welcomeTitle}>Welcome to Swagly</Text>

          <Text style={styles.welcomeSubtitle}>
            Your beauty journey starts here.
          </Text>

          <Text style={styles.guestNote}>
            Sign in to manage your account when our customer service becomes
            available.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => openAuth("login")}
          >
            <Text style={styles.primaryButtonText}>SIGN IN</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => openAuth("register")}
          >
            <Text style={styles.secondaryButtonText}>CREATE AN ACCOUNT</Text>
          </Pressable>

          <Text style={styles.apiNotice}>
            Account services are coming soon.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>My Account</Text>

        <View style={styles.menuCard}>
          <AccountRow
            icon="receipt-outline"
            title="My Orders"
            subtitle="Your orders and order history"
            onPress={() => openSection("orders")}
          />

          <View style={styles.divider} />

          <AccountRow
            icon="location-outline"
            title="My Addresses"
            subtitle="Manage delivery addresses"
            onPress={() => openSection("addresses")}
          />
        </View>

        <Text style={styles.sectionTitle}>Explore Swagly</Text>

        <View style={styles.menuCard}>
          <AccountRow
            icon="grid-outline"
            title="Shop Categories"
            subtitle="Explore our beauty collection"
            onPress={() => router.push("/categories" as any)}
          />

          <View style={styles.divider} />

          <AccountRow
            icon="bag-handle-outline"
            title="My Bag"
            subtitle="Review products in your cart"
            onPress={() => router.push("/cart" as any)}
          />
        </View>

        <Text style={styles.footer}>SWAGLY · BEAUTY & YOU</Text>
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
    height: 63,
    paddingHorizontal: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F3E9ED",
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#31252C",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 35,
  },
  welcomeCard: {
    backgroundColor: "#FAEFF3",
    borderRadius: 16,
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 26,
  },
  avatar: {
    height: 76,
    width: 76,
    borderRadius: 38,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EED4DE",
  },
  welcomeTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#422A34",
    marginTop: 15,
  },
  welcomeSubtitle: {
    fontSize: 13,
    color: "#8B6374",
    marginTop: 6,
  },
  guestNote: {
    color: "#806C76",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  primaryButton: {
    width: "100%",
    backgroundColor: PINK,
    paddingVertical: 15,
    borderRadius: 9,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 0.7,
  },
  secondaryButton: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderColor: PINK,
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 11,
  },
  secondaryButtonText: {
    color: PINK,
    fontWeight: "800",
    fontSize: 13,
  },
  apiNotice: {
    marginTop: 13,
    fontSize: 11,
    color: "#977E89",
    textAlign: "center",
  },
  sectionTitle: {
    marginTop: 26,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "800",
    color: "#31272C",
  },
  menuCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0E5E9",
    borderRadius: 13,
    overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 76,
    paddingHorizontal: 13,
  },
  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#FBEFF3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#352B30",
  },
  menuSubtitle: {
    fontSize: 11,
    color: "#988B91",
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginLeft: 68,
    backgroundColor: "#F4EBEF",
  },
  footer: {
    textAlign: "center",
    fontSize: 10,
    letterSpacing: 2,
    color: "#AD8D9B",
    marginTop: 30,
  },
});
