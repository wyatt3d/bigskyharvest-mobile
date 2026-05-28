import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { categoryFor, CATEGORIES, fmtDateRange, wageHeadline, type Job } from "@/lib/types";

export function JobCard({ job }: { job: Job }) {
  const cat = CATEGORIES[categoryFor(job)];
  const dates = fmtDateRange(job.start_date, job.end_date);
  const wage = wageHeadline(job.wage_text);

  return (
    <Pressable
      onPress={() => router.push(`/job/${job.id}`)}
      className="bg-white rounded-2xl border border-stone-200 overflow-hidden active:opacity-80"
    >
      <View className="aspect-[5/3] bg-stone-100 items-center justify-center relative">
        <Text className="text-6xl">{cat.icon}</Text>
        <View className="absolute top-3 left-3 bg-white/85 border border-stone-200/60 rounded-full px-2.5 py-1">
          <Text className="text-[10px] font-medium uppercase tracking-wide text-stone-700">
            {cat.label}
          </Text>
        </View>
        {job.status !== "open" && (
          <View className="absolute top-3 right-3 bg-stone-900 rounded-full px-2.5 py-1">
            <Text className="text-[10px] font-semibold uppercase tracking-wide text-white">
              {job.status}
            </Text>
          </View>
        )}
      </View>
      <View className="p-4">
        <View className="flex-row items-start justify-between gap-2">
          <Text className="font-semibold text-stone-900 flex-1" numberOfLines={1}>
            {job.title}
          </Text>
          {wage && <Text className="text-sm font-semibold text-stone-900">{wage}</Text>}
        </View>
        <Text className="text-sm text-stone-500 mt-0.5">
          {job.city}, {job.state}
          {dates ? ` · ${dates}` : ""}
        </Text>
        <View className="flex-row gap-1.5 mt-3">
          {job.housing_provided && (
            <View className="bg-stone-100 rounded-full px-2.5 py-1">
              <Text className="text-[11px] text-stone-700">Housing</Text>
            </View>
          )}
          {job.meals_provided && (
            <View className="bg-stone-100 rounded-full px-2.5 py-1">
              <Text className="text-[11px] text-stone-700">Meals</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
