import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { useAuth } from "@/lib/auth-context";

function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return (
    <View className={`w-10 h-10 rounded-full items-center justify-center ${focused ? "bg-amber-100" : ""}`}>
      <Text className="text-xl">{glyph}</Text>
    </View>
  );
}

export default function TabsLayout() {
  const { profile } = useAuth();
  const showPost = profile?.role === "farmer";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FAF7F0",
          borderTopColor: "#E7E5E4",
          paddingTop: 6,
          height: 84,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "500" },
        tabBarActiveTintColor: "#B45309",
        tabBarInactiveTintColor: "#78716C",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Browse",
          tabBarIcon: ({ focused }) => <TabIcon glyph="🌾" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: "Host",
          href: showPost ? "/(tabs)/post" : null,
          tabBarIcon: ({ focused }) => <TabIcon glyph="🚜" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "You",
          tabBarIcon: ({ focused }) => <TabIcon glyph="👤" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
