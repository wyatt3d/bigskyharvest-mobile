import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

const url = (Constants.expoConfig?.extra?.supabaseUrl as string) ?? "";
const anonKey = (Constants.expoConfig?.extra?.supabaseAnonKey as string) ?? "";

if (!url || !anonKey) {
  throw new Error("Supabase URL/anon key missing in app.json extra.");
}

export const supabase = createClient(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
