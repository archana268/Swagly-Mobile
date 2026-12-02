import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import type { RootState } from "../store/store";

const PINK = "#AE315C";
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[6-9]\d{9}$/;
const pinRegex = /^\d{6}$/;

type PaymentMethod = "cod" | "upi";

const money = (amount: number) => `₹${amount.toFixed(2)}`;

function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  maxLength,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: "default" | "email-address" | "phone-pad" | "number-pad";
  maxLength?: number;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#AC9AA2"
        keyboardType={keyboardType}
        maxLength={maxLength}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
        autoCorrect={false}
      />
    </View>
  );
}

export default function CheckoutScreen() {
  const items = useSelector((state: RootState) => state.cart.items);

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");

  const [payment, setPayment] = useState<PaymentMethod>("cod");

  const [formError, setFormError] = useState("");
  const [detailsChecked, setDetailsChecked] = useState(false);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [items],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const updateField = (setter: (value: string) => void, value: string) => {
    setter(value);
    setDetailsChecked(false);
    setFormError("");
  };

  const validateAddress = () => {
    if (fullName.trim().length < 2) {
      return "Please enter your full name.";
    }

    if (!phoneRegex.test(mobile.trim())) {
      return "Enter a valid 10-digit Indian mobile number.";
    }

    if (email.trim() && !emailRegex.test(email.trim())) {
      return "Please enter a valid email address.";
    }

    if (address.trim().length < 10) {
      return "Please enter your complete delivery address.";
    }

    if (!city.trim()) {
      return "Please enter your city.";
    }

    if (!stateName.trim()) {
      return "Please enter your state.";
    }

    if (!pinRegex.test(pinCode.trim())) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return "";
  };

  const checkDetails = () => {
    const error = validateAddress();

    if (error) {
      setFormError(error);
      setDetailsChecked(false);
      return;
    }

    setFormError("");
    setDetailsChecked(true);

    Alert.alert(
      "Delivery Details Checked",
      "Your delivery form is valid. No details have been submitted. Order placement will be available once checkout APIs are connected.",
    );
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={25} color="#342A30" />
          </Pressable>
          <Text style={styles.headerTitle}>Checkout</Text>
          <View style={{ width: 25 }} />
        </View>

        <View style={styles.empty}>
          <Ionicons name="bag-handle-outline" size={68} color="#CBA6B5" />
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.muted}>
            Add some beauty essentials before checkout.
          </Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/" as any)}
          >
            <Text style={styles.primaryText}>CONTINUE SHOPPING</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to cart"
        >
          <Ionicons name="arrow-back" size={25} color="#342A30" />
        </Pressable>

        <Text style={styles.headerTitle}>Secure Checkout</Text>

        <Ionicons name="bag-handle-outline" size={24} color={PINK} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>SWAGLY · BEAUTY & YOU</Text>
            <Text style={styles.pageTitle}>Checkout</Text>
            <Text style={styles.introText}>
              Review your bag and enter your delivery details.
            </Text>
          </View>

          <View style={styles.notice}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={PINK}
            />
            <Text style={styles.noticeText}>
              Checkout preview only. Payments and order placement are not yet
              available.
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Ionicons name="location-outline" size={22} color={PINK} />
              <Text style={styles.sectionTitle}>Delivery Details</Text>
            </View>

            <FormField
              label="Full Name *"
              value={fullName}
              onChangeText={(value) => updateField(setFullName, value)}
              placeholder="Enter your full name"
            />

            <FormField
              label="Mobile Number *"
              value={mobile}
              onChangeText={(value) => updateField(setMobile, value)}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
            />

            <FormField
              label="Email Address (Optional)"
              value={email}
              onChangeText={(value) => updateField(setEmail, value)}
              placeholder="Enter your email"
              keyboardType="email-address"
            />

            <FormField
              label="Full Address *"
              value={address}
              onChangeText={(value) => updateField(setAddress, value)}
              placeholder="House, building, street and area"
              multiline
            />

            <FormField
              label="Landmark (Optional)"
              value={landmark}
              onChangeText={(value) => updateField(setLandmark, value)}
              placeholder="Nearby landmark"
            />

            <FormField
              label="City *"
              value={city}
              onChangeText={(value) => updateField(setCity, value)}
              placeholder="Enter city"
            />

            <FormField
              label="State *"
              value={stateName}
              onChangeText={(value) => updateField(setStateName, value)}
              placeholder="Enter state"
            />

            <FormField
              label="PIN Code *"
              value={pinCode}
              onChangeText={(value) => updateField(setPinCode, value)}
              placeholder="6-digit PIN code"
              keyboardType="number-pad"
              maxLength={6}
            />

            {!!formError && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#AD2D4E"
                />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            )}

            <Pressable style={styles.validateButton} onPress={checkDetails}>
              <Ionicons
                name={
                  detailsChecked
                    ? "checkmark-circle-outline"
                    : "checkmark-outline"
                }
                size={19}
                color={PINK}
              />
              <Text style={styles.validateText}>
                {detailsChecked
                  ? "DETAILS VALIDATED"
                  : "CHECK DELIVERY DETAILS"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Ionicons name="bag-handle-outline" size={22} color={PINK} />
              <Text style={styles.sectionTitle}>Order Summary</Text>
            </View>

            <Text style={styles.secondaryText}>
              {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
            </Text>

            {items.map((item) => (
              <View key={String(item.id)} style={styles.productRow}>
                <View style={styles.productDetails}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.productMeta}>
                    Qty: {item.quantity} × {money(item.price)}
                  </Text>
                </View>

                <Text style={styles.productTotal}>
                  {money(item.quantity * item.price)}
                </Text>
              </View>
            ))}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryAmount}>{money(subtotal)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.pendingText}>To be calculated</Text>
            </View>

            <Text style={styles.shippingNote}>
              Shipping charges and final payable total will be confirmed when
              the checkout API is available.
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Ionicons name="wallet-outline" size={22} color={PINK} />
              <Text style={styles.sectionTitle}>Payment Preference</Text>
            </View>

            <Text style={styles.secondaryText}>
              Preview only — payment availability will be confirmed by the
              backend.
            </Text>

            {(
              [
                {
                  id: "cod",
                  label: "Cash on Delivery",
                  icon: "cash-outline",
                },
                {
                  id: "upi",
                  label: "UPI Payment",
                  icon: "phone-portrait-outline",
                },
              ] as const
            ).map((option) => (
              <Pressable
                key={option.id}
                style={[
                  styles.paymentOption,
                  payment === option.id && styles.paymentSelected,
                ]}
                onPress={() => setPayment(option.id)}
              >
                <Ionicons name={option.icon} size={23} color={PINK} />
                <Text style={styles.paymentText}>{option.label}</Text>
                <Ionicons
                  name={
                    payment === option.id
                      ? "radio-button-on"
                      : "radio-button-off"
                  }
                  size={22}
                  color={PINK}
                />
              </Pressable>
            ))}
          </View>

          <Text style={styles.footerNote}>
            Your details and payment preference are held only in this screen.
            They are not submitted or saved to a customer account.
          </Text>
        </ScrollView>

        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>BAG SUBTOTAL</Text>
            <Text style={styles.bottomPrice}>{money(subtotal)}</Text>
            <Text style={styles.bottomNote}>Excludes shipping</Text>
          </View>

          <View style={styles.disabledButton}>
            <Ionicons name="lock-closed-outline" size={17} color="#FFFFFF" />
            <Text style={styles.disabledText}>PLACE ORDER</Text>
          </View>
        </View>

        <Text style={styles.disabledCaption}>Order placement coming soon</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#FFF" },
  header: {
    height: 60,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F1E6EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342930",
  },
  content: { paddingBottom: 24 },
  intro: {
    paddingHorizontal: 19,
    paddingTop: 24,
    paddingBottom: 23,
    backgroundColor: "#FAEFF3",
  },
  eyebrow: {
    color: PINK,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#3B2932",
    marginTop: 9,
  },
  introText: {
    color: "#8E7180",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 20,
  },
  notice: {
    flexDirection: "row",
    gap: 9,
    margin: 16,
    padding: 13,
    backgroundColor: "#FBF1F5",
    borderRadius: 10,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: "#896576",
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 17,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F0E3E9",
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#342B30",
  },
  field: { marginTop: 11 },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#54434C",
    marginBottom: 8,
  },
  input: {
    height: 47,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#EADCE2",
    borderRadius: 8,
    fontSize: 13,
    color: "#342930",
    backgroundColor: "#FFFCFD",
  },
  multilineInput: {
    height: 78,
    paddingTop: 12,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF0F3",
    borderRadius: 8,
    padding: 11,
    marginTop: 14,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: "#AD2D4E",
  },
  validateButton: {
    borderWidth: 1,
    borderColor: PINK,
    borderRadius: 9,
    padding: 13,
    marginTop: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
  },
  validateText: {
    fontSize: 12,
    fontWeight: "800",
    color: PINK,
  },
  secondaryText: {
    fontSize: 12,
    color: "#978690",
    lineHeight: 18,
    marginBottom: 12,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F4EDF0",
    gap: 10,
  },
  productDetails: { flex: 1 },
  productName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#3B3035",
  },
  productMeta: {
    fontSize: 11,
    color: "#92848A",
    marginTop: 6,
  },
  productTotal: {
    fontSize: 13,
    fontWeight: "800",
    color: "#3C3037",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0E5E9",
    marginVertical: 15,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#6C5F66",
  },
  summaryAmount: {
    fontSize: 17,
    fontWeight: "800",
    color: "#352A30",
  },
  pendingText: {
    fontSize: 12,
    color: "#987783",
  },
  shippingNote: {
    fontSize: 11,
    color: "#A09199",
    lineHeight: 17,
    marginTop: 4,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEDFE5",
    borderRadius: 10,
    marginTop: 9,
  },
  paymentSelected: {
    borderColor: PINK,
    backgroundColor: "#FFF7FA",
  },
  paymentText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: "#493A42",
  },
  footerNote: {
    paddingHorizontal: 26,
    fontSize: 11,
    color: "#A08C95",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 3,
  },
  bottomBar: {
    paddingHorizontal: 17,
    paddingTop: 13,
    paddingBottom: 5,
    borderTopWidth: 1,
    borderTopColor: "#F0E4E9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bottomLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#A09098",
  },
  bottomPrice: {
    fontSize: 20,
    fontWeight: "800",
    color: "#342930",
    marginTop: 2,
  },
  bottomNote: {
    fontSize: 10,
    color: "#A09299",
  },
  disabledButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#C7A5B2",
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderRadius: 8,
  },
  disabledText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  disabledCaption: {
    fontSize: 10,
    textAlign: "center",
    color: "#A49199",
    paddingBottom: 9,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#352B30",
    marginTop: 18,
  },
  muted: {
    color: "#95858C",
    fontSize: 13,
    textAlign: "center",
    marginTop: 9,
  },
  primaryButton: {
    backgroundColor: PINK,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 9,
    marginTop: 23,
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
});
