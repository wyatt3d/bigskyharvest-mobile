import { useState } from "react";
import { Text, View, KeyboardAvoidingView, Platform } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { supabase } from "@/lib/supabase";

export default function Verify() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function verify() {
    const trimmed = code.trim();
    if (trimmed.length < 6) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({
      email: email!,
      token: trimmed,
      type: "email",
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/");
  }

  async function resend() {
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email!,
      options: { shouldCreateUser: true },
    });
    if (error) setError(error.message);
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 px-6 pt-12"
      >
        <Text className="text-3xl font-bold tracking-tight text-stone-900">Enter the code</Text>
        <Text className="text-stone-600 mt-1">Sent to {email}.</Text>

        <View className="mt-10 gap-4">
          <TextField
            label="6-digit code"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            placeholder="123456"
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
            maxLength={6}
            error={error}
          />
          <PrimaryButton
            label={loading ? "Verifying…" : "Continue"}
            onPress={verify}
            loading={loading}
            disabled={code.length < 6}
          />
          <PrimaryButton variant="ghost" label="Resend code" onPress={resend} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
