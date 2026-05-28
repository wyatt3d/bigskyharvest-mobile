import { useState } from "react";
import { Text, View, ScrollView, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { UserRole } from "@/lib/types";

export default function Onboarding() {
  const { user, refreshProfile } = useAuth();
  const [role, setRole] = useState<UserRole | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("MT");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!user || !role || !fullName.trim()) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName.trim(),
      role,
      phone: phone.trim() || null,
      city: city.trim() || null,
      state: state.trim().toUpperCase() || null,
      bio: bio.trim() || null,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    await refreshProfile();
    router.replace("/(tabs)");
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="px-6 pt-10 pb-12" keyboardShouldPersistTaps="handled">
          <Text className="text-3xl font-bold tracking-tight text-stone-900">Set up your profile</Text>
          <Text className="text-stone-600 mt-1">Quick details so the platform works for you.</Text>

          <Text className="text-sm font-medium text-stone-700 mt-8 mb-2">I&rsquo;m a…</Text>
          <View className="flex-row gap-3">
            <RolePick label="Farmer / Rancher" hint="Posting jobs" active={role === "farmer"} onPress={() => setRole("farmer")} />
            <RolePick label="Seasonal worker" hint="Looking for work" active={role === "worker"} onPress={() => setRole("worker")} />
          </View>

          <View className="gap-4 mt-6">
            <TextField label="Full name" value={fullName} onChangeText={setFullName} placeholder="Jane Doe" />
            <TextField label="Phone" value={phone} onChangeText={setPhone} placeholder="(406) 555-0100" keyboardType="phone-pad" />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <TextField label="City / town" value={city} onChangeText={setCity} placeholder="Great Falls" />
              </View>
              <View className="w-20">
                <TextField label="State" value={state} onChangeText={(t) => setState(t.toUpperCase().slice(0, 2))} maxLength={2} autoCapitalize="characters" />
              </View>
            </View>
            <TextField
              label="A few words about you"
              value={bio}
              onChangeText={setBio}
              placeholder={role === "farmer" ? "Tell workers about your operation" : "Tell farmers about your experience"}
              multiline
              numberOfLines={3}
              className="h-24 pt-3 text-base"
              error={error}
            />
            <PrimaryButton
              label={loading ? "Saving…" : "Save and continue"}
              onPress={save}
              loading={loading}
              disabled={!role || !fullName.trim()}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function RolePick({
  label,
  hint,
  active,
  onPress,
}: {
  label: string;
  hint: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 rounded-2xl border p-4 ${
        active ? "bg-amber-50 border-amber-400" : "bg-white border-stone-200"
      }`}
    >
      <Text className="font-semibold text-stone-900">{label}</Text>
      <Text className="text-xs text-stone-500 mt-0.5">{hint}</Text>
    </Pressable>
  );
}
