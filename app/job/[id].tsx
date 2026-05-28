import { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { router, useLocalSearchParams, Stack } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { categoryFor, CATEGORIES, fmtDateRange, type Job, type Profile } from "@/lib/types";

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [farmer, setFarmer] = useState<Pick<Profile, "id" | "full_name" | "city" | "state"> | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showApply, setShowApply] = useState(false);
  const [message, setMessage] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("jobs").select("*").eq("id", id).maybeSingle();
      const j = (data as Job | null) ?? null;
      setJob(j);
      if (j) {
        const { data: f } = await supabase
          .from("profiles")
          .select("id, full_name, city, state")
          .eq("id", j.farmer_id)
          .maybeSingle();
        setFarmer((f as typeof farmer) ?? null);
        if (user) {
          const { data: ex } = await supabase
            .from("applications")
            .select("id")
            .eq("job_id", j.id)
            .eq("worker_id", user.id)
            .maybeSingle();
          setAlreadyApplied(!!ex);
        }
      }
      setLoading(false);
    })();
  }, [id, user]);

  async function apply() {
    if (!user || !job) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.from("applications").insert({
      job_id: job.id,
      worker_id: user.id,
      message: message.trim() || null,
      worker_phone: phone.trim() || profile?.phone || null,
      worker_email: user.email ?? null,
    });
    setSubmitting(false);
    if (error) {
      if (error.code === "23505") {
        setAlreadyApplied(true);
        setSent(true);
        return;
      }
      setError(error.message);
      return;
    }
    setSent(true);
    setAlreadyApplied(true);
  }

  if (loading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#D97706" />
        </View>
      </Screen>
    );
  }

  if (!job) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-stone-600">Job not found.</Text>
        </View>
      </Screen>
    );
  }

  const cat = CATEGORIES[categoryFor(job)];
  const dates = fmtDateRange(job.start_date, job.end_date);
  const isOwner = user?.id === job.farmer_id;

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" keyboardShouldPersistTaps="handled">
          <View className="px-5 pt-2 flex-row items-center">
            <Pressable onPress={() => router.back()} hitSlop={12} className="py-2 pr-3">
              <Text className="text-stone-600 text-base">← Back</Text>
            </Pressable>
          </View>

          <View className="mx-5 mt-2 aspect-[5/3] bg-stone-100 rounded-2xl items-center justify-center">
            <Text className="text-7xl">{cat.icon}</Text>
            <View className="absolute top-3 left-3 bg-white/85 border border-stone-200/60 rounded-full px-2.5 py-1">
              <Text className="text-[10px] font-medium uppercase tracking-wide text-stone-700">{cat.label}</Text>
            </View>
          </View>

          <View className="px-5 pt-5 gap-2">
            <Text className="text-2xl font-bold tracking-tight text-stone-900">{job.title}</Text>
            <Text className="text-sm text-stone-600">
              {job.city}, {job.state}
              {farmer ? ` · ${farmer.full_name}` : ""}
            </Text>
            <View className="flex-row flex-wrap gap-2 mt-2">
              {job.wage_text && (
                <View className="bg-amber-100 rounded-full px-3 py-1.5">
                  <Text className="text-xs font-semibold text-amber-900">{job.wage_text}</Text>
                </View>
              )}
              {job.housing_provided && (
                <View className="bg-stone-100 rounded-full px-3 py-1.5">
                  <Text className="text-xs text-stone-700">Housing</Text>
                </View>
              )}
              {job.meals_provided && (
                <View className="bg-stone-100 rounded-full px-3 py-1.5">
                  <Text className="text-xs text-stone-700">Meals</Text>
                </View>
              )}
              {dates && (
                <View className="bg-stone-100 rounded-full px-3 py-1.5">
                  <Text className="text-xs text-stone-700">{dates}</Text>
                </View>
              )}
            </View>
          </View>

          <Text className="text-base leading-relaxed text-stone-800 px-5 mt-5 whitespace-pre-wrap">
            {job.description}
          </Text>

          {job.equipment && (
            <View className="px-5 mt-5">
              <Text className="text-sm font-semibold text-stone-900">Equipment / experience</Text>
              <Text className="text-sm text-stone-700 mt-1">{job.equipment}</Text>
            </View>
          )}

          {showApply && !alreadyApplied && (
            <View className="mx-5 mt-6 p-4 bg-white rounded-2xl border border-stone-200 gap-3">
              <Text className="font-semibold text-stone-900">Apply</Text>
              <TextField
                label="Why are you a fit?"
                value={message}
                onChangeText={setMessage}
                placeholder="Tell the farmer about your experience and availability."
                multiline
                numberOfLines={4}
                className="h-28 pt-3"
              />
              <TextField
                label="Phone"
                value={phone}
                onChangeText={setPhone}
                placeholder="(406) 555-0100"
                keyboardType="phone-pad"
                error={error}
              />
              <PrimaryButton
                label={submitting ? "Sending…" : "Send application"}
                onPress={apply}
                loading={submitting}
              />
            </View>
          )}
        </ScrollView>

        {!isOwner && (
          <View className="absolute bottom-6 left-5 right-5">
            {!user ? (
              <PrimaryButton label="Sign in to apply" onPress={() => router.push("/login")} />
            ) : alreadyApplied || sent ? (
              <View className="bg-white border border-amber-300 rounded-full px-5 py-3 items-center">
                <Text className="text-amber-900 font-semibold">Application sent ✓</Text>
              </View>
            ) : job.status !== "open" ? (
              <View className="bg-stone-200 rounded-full px-5 py-3 items-center">
                <Text className="text-stone-700 font-medium">No longer accepting applications</Text>
              </View>
            ) : (
              <PrimaryButton label="Apply for this job" onPress={() => setShowApply(true)} />
            )}
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}
