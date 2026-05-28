import { useEffect, useState, useCallback } from "react";
import { FlatList, View, Text, RefreshControl, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { JobCard } from "@/components/JobCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { Job } from "@/lib/types";

export default function Browse() {
  const { session, profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("jobs")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(50);
    setJobs((data as Job[]) ?? []);
  }, []);

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, [load]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <Screen>
      <View className="px-5 pt-2 pb-3 flex-row items-end justify-between">
        <View>
          <Text className="text-xs font-semibold tracking-wider uppercase text-amber-700">Open this season</Text>
          <Text className="text-3xl font-bold tracking-tight text-stone-900 mt-0.5">Harvest jobs</Text>
          <Text className="text-sm text-stone-600 mt-0.5">{jobs.length} positions across Montana</Text>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#D97706" />
        </View>
      ) : jobs.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-stone-500 text-center">No open jobs right now. Check back soon.</Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(j) => j.id}
          contentContainerClassName="px-5 pb-8 gap-4"
          renderItem={({ item }) => <JobCard job={item} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#D97706" />}
        />
      )}

      {!session && (
        <View className="absolute bottom-6 left-5 right-5">
          <PrimaryButton label="Sign in" onPress={() => router.push("/login")} />
        </View>
      )}
      {session && !profile && (
        <View className="absolute bottom-6 left-5 right-5">
          <PrimaryButton label="Finish setup" onPress={() => router.push("/onboarding")} />
        </View>
      )}
    </Screen>
  );
}
