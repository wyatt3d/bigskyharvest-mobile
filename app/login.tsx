import { useState } from "react";
import { Text, View, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { shouldCreateUser: true },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push({ pathname: "/verify", params: { email: trimmed } });
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 px-6 pt-12"
      >
        <Text className="text-3xl font-bold tracking-tight text-stone-900">Sign in</Text>
        <Text className="text-stone-600 mt-1">Welcome to BigSkyHarvest.</Text>

        <View className="mt-10 gap-4">
          <TextField
            label="Email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            error={error}
          />
          <PrimaryButton
            label={loading ? "Sending…" : "Send sign-in code"}
            onPress={sendCode}
            loading={loading}
            disabled={!email}
          />
          <Text className="text-xs text-stone-500 text-center">
            We&rsquo;ll email a 6-digit code. No passwords.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
