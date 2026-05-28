import { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, ActivityIndicator, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { PrimaryButton } from "@/components/PrimaryButton";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import type { Application, Job } from "@/lib/types";

export default function Dashboard() {
  const { session, profile, signOut } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [jobsById, setJobsById] = useState<Map<string, Job>>(new Map());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!profile) return;
    if (profile.role === "farmer") {
      const { data: j } = await supabase
        .from("jobs")
        .select("*")
        .eq("farmer_id", profile.id)
        .order("created_at", { ascending: false });
      setJobs((j as Job[]) ?? []);
      const ids = (j as Job[] | null)?.map((x) => x.id) ?? [];
      if (ids.length) {
        const { data: a } = await supabase
          .from("applications")
          .select("*")
          .in("job_id", ids)
          .order("created_at", { ascending: false });
        setApps((a as Application[]) ?? []);
      } else {
        setApps([]);
      }
    } else {
      const { data: a } = await supabase
        .from("applications")
        .select("*")
        .eq("worker_id", profile.id)
        .order("created_at", { ascending: false });
      const apps = (a as Application[]) ?? [];
      setApps(apps);
      const jobIds = apps.map((x) => x.job_id);
      if (jobIds.length) {
        const { data: j } = await supabase.from("jobs").select("*").in("id", jobIds);
        const map = new Map<string, Job>();
        for (const jj of (j as Job[]) ?? []) map.set(jj.id, jj);
        setJobsById(map);
      }
    }
  }, [profile]);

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

  if (!session) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-8 gap-4">
          <Text className="text-lg font-semibold text-stone-900 text-center">Sign in to see your dashboard</Text>
          <PrimaryButton label="Sign in" onPress={() => router.push("/login")} />
        </View>
      </Screen>
    );
  }
  if (!profile) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-8 gap-4">
          <Text className="text-stone-700 text-center">Finish setting up your profile.</Text>
          <PrimaryButton label="Continue setup" onPress={() => router.push("/onboarding")} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#D97706" />
        </View>
      ) : (
        <ScrollView
          contentContainerClassName="px-5 pt-2 pb-12 gap-4"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#D97706" />}
        >
          <View className="flex-row items-end justify-between">
            <View>
              <Text className="text-xs font-semibold tracking-wider uppercase text-amber-700">
                {profile.role === "farmer" ? "Your jobs" : "Your applications"}
              </Text>
              <Text className="text-3xl font-bold tracking-tight text-stone-900 mt-0.5">
                {profile.full_name.split(" ")[0]}
              </Text>
            </View>
            <Pressable onPress={signOut} hitSlop={10}>
              <Text className="text-sm text-stone-600">Sign out</Text>
            </Pressable>
          </View>

          {profile.role === "farmer" ? (
            <FarmerView jobs={jobs} apps={apps} />
          ) : (
            <WorkerView apps={apps} jobsById={jobsById} />
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

function FarmerView({ jobs, apps }: { jobs: Job[]; apps: Application[] }) {
  if (jobs.length === 0) {
    return (
      <View className="rounded-3xl border border-dashed border-stone-300 p-8 items-center mt-2">
        <Text className="text-stone-600 text-center">You haven&rsquo;t posted any jobs yet.</Text>
        <View className="mt-4">
          <PrimaryButton label="Post your first job" onPress={() => router.push("/(tabs)/post")} />
        </View>
      </View>
    );
  }
  return (
    <View className="gap-3">
      {jobs.map((j) => {
        const jobApps = apps.filter((a) => a.job_id === j.id);
        return (
          <Pressable
            key={j.id}
            onPress={() => router.push(`/job/${j.id}`)}
            className="bg-white rounded-2xl border border-stone-200 p-4 active:opacity-80"
          >
            <View className="flex-row justify-between items-start">
              <Text className="font-semibold text-stone-900 flex-1" numberOfLines={1}>{j.title}</Text>
              <View className={`rounded-full px-2.5 py-1 ${j.status === "open" ? "bg-amber-100" : "bg-stone-100"}`}>
                <Text className="text-[10px] font-semibold uppercase tracking-wide text-amber-900">{j.status}</Text>
              </View>
            </View>
            <Text className="text-sm text-stone-500 mt-0.5">
              {j.city}, {j.state} · {jobApps.length} applicant{jobApps.length === 1 ? "" : "s"}
            </Text>
            {jobApps.slice(0, 3).map((a) => (
              <View key={a.id} className="border-t border-stone-100 pt-2 mt-2">
                <Text className="text-sm text-stone-700" numberOfLines={2}>
                  {a.message ?? "(no message)"}
                </Text>
                <Text className="text-xs text-stone-500 mt-1">
                  {a.worker_phone ? `📞 ${a.worker_phone}` : ""} {a.worker_email ? ` ✉ ${a.worker_email}` : ""}
                </Text>
              </View>
            ))}
            {jobApps.length > 3 && (
              <Text className="text-xs text-stone-500 mt-2">+{jobApps.length - 3} more</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function WorkerView({ apps, jobsById }: { apps: Application[]; jobsById: Map<string, Job> }) {
  if (apps.length === 0) {
    return (
      <View className="rounded-3xl border border-dashed border-stone-300 p-8 items-center mt-2">
        <Text className="text-stone-600 text-center">You haven&rsquo;t applied to anything yet.</Text>
        <View className="mt-4">
          <PrimaryButton label="Browse jobs" onPress={() => router.push("/(tabs)")} />
        </View>
      </View>
    );
  }
  return (
    <View className="gap-3">
      {apps.map((a) => {
        const j = jobsById.get(a.job_id);
        return (
          <Pressable
            key={a.id}
            onPress={() => j && router.push(`/job/${j.id}`)}
            className="bg-white rounded-2xl border border-stone-200 p-4 active:opacity-80 flex-row justify-between items-start"
          >
            <View className="flex-1 pr-3">
              <Text className="font-semibold text-stone-900" numberOfLines={1}>
                {j?.title ?? "Job removed"}
              </Text>
              {j && (
                <Text className="text-sm text-stone-500 mt-0.5">
                  {j.city}, {j.state}
                </Text>
              )}
              <Text className="text-xs text-stone-500 mt-1">
                Sent {new Date(a.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View className="bg-stone-100 rounded-full px-2.5 py-1">
              <Text className="text-[10px] font-semibold uppercase tracking-wide text-stone-700">{a.status}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
