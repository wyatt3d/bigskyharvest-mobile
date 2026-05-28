import { useState } from "react";
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

export default function PostJob() {
  const { profile } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState(profile?.city ?? "");
  const [state, setState] = useState(profile?.state ?? "MT");
  const [wage, setWage] = useState("");
  const [equipment, setEquipment] = useState("");
  const [housing, setHousing] = useState(false);
  const [meals, setMeals] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!profile || profile.role !== "farmer") {
      setError("Only farmer accounts can post jobs.");
      return;
    }
    if (!title.trim() || !description.trim() || !city.trim()) {
      setError("Title, description, and city are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const { data, error } = await supabase
      .from("jobs")
      .insert({
        farmer_id: profile.id,
        title: title.trim(),
        description: description.trim(),
        city: city.trim(),
        state: state.toUpperCase(),
        wage_text: wage.trim() || null,
        equipment: equipment.trim() || null,
        housing_provided: housing,
        meals_provided: meals,
        contact_method: "in_app",
      })
      .select("id")
      .single();
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace(`/job/${data.id}`);
  }

  if (profile && profile.role !== "farmer") {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-lg font-semibold text-stone-900 text-center">
            Posting requires a farmer account
          </Text>
          <Text className="text-stone-600 mt-2 text-center">
            Your account is set up as a worker. Contact support to switch.
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView contentContainerClassName="px-5 pt-2 pb-12 gap-4" keyboardShouldPersistTaps="handled">
          <View>
            <Text className="text-xs font-semibold tracking-wider uppercase text-amber-700">For hosts</Text>
            <Text className="text-3xl font-bold tracking-tight text-stone-900 mt-0.5">Post a harvest job</Text>
            <Text className="text-sm text-stone-600 mt-0.5">
              Specific posts with clear dates and housing fill fastest.
            </Text>
          </View>

          <TextField label="Title *" value={title} onChangeText={setTitle} placeholder="Combine operator — wheat harvest" />
          <TextField
            label="Description *"
            value={description}
            onChangeText={setDescription}
            placeholder="What's the gig, what's the operation like, what does a day look like?"
            multiline
            numberOfLines={6}
            className="h-32 pt-3"
          />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <TextField label="City *" value={city} onChangeText={setCity} placeholder="Conrad" />
            </View>
            <View className="w-20">
              <TextField label="State" value={state} onChangeText={(t) => setState(t.toUpperCase().slice(0, 2))} maxLength={2} autoCapitalize="characters" />
            </View>
          </View>
          <TextField label="Pay" value={wage} onChangeText={setWage} placeholder="$22-28/hr DOE" />
          <TextField
            label="Equipment / experience"
            value={equipment}
            onChangeText={setEquipment}
            placeholder="Case IH 8250 combine, semi trucks, grain carts"
            multiline
            numberOfLines={3}
            className="h-24 pt-3"
          />

          <View className="flex-row gap-3 mt-2">
            <Toggle label="Housing provided" active={housing} onPress={() => setHousing(!housing)} />
            <Toggle label="Meals provided" active={meals} onPress={() => setMeals(!meals)} />
          </View>

          {error && <Text className="text-sm text-red-600">{error}</Text>}

          <PrimaryButton
            label={submitting ? "Posting…" : "Post job"}
            onPress={submit}
            loading={submitting}
            disabled={!title.trim() || !description.trim() || !city.trim()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Toggle({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 rounded-2xl border p-3 ${active ? "bg-amber-50 border-amber-400" : "bg-white border-stone-200"}`}
    >
      <Text className="text-sm font-medium text-stone-900">{label}</Text>
      <Text className={`text-xs mt-0.5 ${active ? "text-amber-700" : "text-stone-500"}`}>
        {active ? "Included" : "Tap to include"}
      </Text>
    </Pressable>
  );
}
