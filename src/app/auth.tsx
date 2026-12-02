import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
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

const PINK = "#AE315C";

type Mode = "login" | "register" | "forgot";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10}$/;

export default function AuthScreen() {
  const params = useLocalSearchParams<{
    mode?: string;
  }>();

  const initialMode: Mode =
    params.mode === "register"
      ? "register"
      : params.mode === "forgot"
        ? "forgot"
        : "login";

  const [mode, setMode] = useState<Mode>(initialMode);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const validate = (): string => {
    if (mode === "login") {
      const value = identifier.trim();

      if (!value) {
        return "Please enter your email or mobile number.";
      }

      if (!emailPattern.test(value) && !phonePattern.test(value)) {
        return "Enter a valid email or 10-digit mobile number.";
      }

      if (!password) {
        return "Please enter your password.";
      }

      return "";
    }

    if (mode === "register") {
      if (fullName.trim().length < 2) {
        return "Please enter your full name.";
      }

      if (!emailPattern.test(email.trim())) {
        return "Please enter a valid email address.";
      }

      if (!phonePattern.test(mobile.trim())) {
        return "Please enter a valid 10-digit mobile number.";
      }

      if (password.length < 8) {
        return "Password must contain at least 8 characters.";
      }

      if (password !== confirmPassword) {
        return "Passwords do not match.";
      }

      return "";
    }

    if (!emailPattern.test(email.trim())) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  const handleSubmit = () => {
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");

    const action =
      mode === "login"
        ? "Sign In"
        : mode === "register"
          ? "Registration"
          : "Password Recovery";

    Alert.alert(
      `${action} Coming Soon`,
      "Your form details are valid, but the Swagly customer authentication API is not connected yet. No information has been submitted.",
      [{ text: "OK" }],
    );
  };

  const title =
    mode === "login"
      ? "Welcome Back"
      : mode === "register"
        ? "Create Account"
        : "Forgot Password?";

  const subtitle =
    mode === "login"
      ? "Sign in to your Swagly account"
      : mode === "register"
        ? "Join the Swagly beauty community"
        : "Enter your email to recover your account";

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back">
          <Ionicons name="arrow-back-outline" size={25} color="#342A30" />
        </Pressable>

        <Text style={styles.headerTitle}>
          {mode === "login"
            ? "Sign In"
            : mode === "register"
              ? "Register"
              : "Reset Password"}
        </Text>

        <View style={{ width: 25 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoCircle}>
            <Ionicons
              name={
                mode === "forgot" ? "lock-closed-outline" : "person-outline"
              }
              size={34}
              color={PINK}
            />
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <View style={styles.form}>
            {mode === "register" && (
              <>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#A99AA1"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />

                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#A99AA1"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Text style={styles.label}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#A99AA1"
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </>
            )}

            {mode === "login" && (
              <>
                <Text style={styles.label}>Email or Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Email or 10-digit mobile"
                  placeholderTextColor="#A99AA1"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </>
            )}

            {mode === "forgot" && (
              <>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your registered email"
                  placeholderTextColor="#A99AA1"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </>
            )}

            {mode !== "forgot" && (
              <>
                <Text style={styles.label}>Password</Text>

                <View style={styles.passwordWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter password"
                    placeholderTextColor="#A99AA1"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Pressable
                    onPress={() => setShowPassword((value) => !value)}
                    accessibilityLabel={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={21}
                      color="#9D8792"
                    />
                  </Pressable>
                </View>
              </>
            )}

            {mode === "register" && (
              <>
                <Text style={styles.label}>Confirm Password</Text>

                <View style={styles.passwordWrap}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Confirm password"
                    placeholderTextColor="#A99AA1"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Pressable
                    onPress={() => setShowConfirmPassword((value) => !value)}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={21}
                      color="#9D8792"
                    />
                  </Pressable>
                </View>

                <Text style={styles.passwordHint}>
                  Use at least 8 characters.
                </Text>
              </>
            )}

            {mode === "login" && (
              <Pressable
                style={styles.forgotLink}
                onPress={() => changeMode("forgot")}
              >
                <Text style={styles.link}>Forgot Password?</Text>
              </Pressable>
            )}

            {!!error && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color="#A82849"
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Pressable style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitText}>
                {mode === "login"
                  ? "SIGN IN"
                  : mode === "register"
                    ? "CREATE ACCOUNT"
                    : "CONTINUE"}
              </Text>

              <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
            </Pressable>

            <Text style={styles.apiNotice}>
              Authentication services are not yet connected. No details will be
              submitted.
            </Text>
          </View>

          <View style={styles.footer}>
            {mode === "login" ? (
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>New to Swagly? </Text>
                <Pressable onPress={() => changeMode("register")}>
                  <Text style={styles.link}>Create Account</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>
                  {mode === "register"
                    ? "Already have an account? "
                    : "Remember your password? "}
                </Text>
                <Pressable onPress={() => changeMode("login")}>
                  <Text style={styles.link}>Sign In</Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 60,
    paddingHorizontal: 19,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F3E8EC",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#342A30",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 30,
    paddingBottom: 35,
  },
  logoCircle: {
    height: 76,
    width: 76,
    borderRadius: 38,
    backgroundColor: "#FAEAF0",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  title: {
    textAlign: "center",
    fontSize: 27,
    fontWeight: "800",
    color: "#382831",
    marginTop: 20,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    color: "#927E88",
    marginTop: 7,
  },
  form: {
    marginTop: 30,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#493841",
    marginBottom: 9,
    marginTop: 15,
  },
  input: {
    height: 51,
    borderWidth: 1,
    borderColor: "#E9DAE0",
    backgroundColor: "#FFFBFC",
    borderRadius: 9,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#342A30",
  },
  passwordWrap: {
    height: 51,
    borderWidth: 1,
    borderColor: "#E9DAE0",
    backgroundColor: "#FFFBFC",
    borderRadius: 9,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: "#342A30",
    height: "100%",
  },
  passwordHint: {
    fontSize: 11,
    color: "#9B8892",
    marginTop: 7,
  },
  forgotLink: {
    alignSelf: "flex-end",
    paddingVertical: 13,
  },
  link: {
    color: PINK,
    fontWeight: "700",
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: "#FFF0F3",
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: "#A82849",
    fontSize: 12,
  },
  submitButton: {
    height: 53,
    marginTop: 25,
    backgroundColor: PINK,
    borderRadius: 9,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  apiNotice: {
    marginTop: 13,
    fontSize: 11,
    color: "#A08E97",
    textAlign: "center",
    lineHeight: 17,
  },
  footer: {
    marginTop: 35,
    alignItems: "center",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
  },
  footerText: {
    fontSize: 13,
    color: "#8A7B83",
  },
});
