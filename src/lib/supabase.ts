import { createClient, SupportedStorage } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AppState, Platform } from "react-native";

// ---------------------------------------------------------------
// Storage adapter: menghubungkan Supabase ke penyimpanan terenkripsi
// (iOS Keychain / Android Keystore) lewat expo-secure-store.
// Di web SecureStore tidak ada, jadi fallback ke localStorage.
// ---------------------------------------------------------------
const isWeb = Platform.OS === "web";
const hasLocalStorage = () => typeof window !== "undefined" && !!window.localStorage;

// Bentuknya harus sesuai antarmuka storage Supabase: getItem, setItem, removeItem
const ExpoSecureStoreAdapter: SupportedStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (isWeb) return hasLocalStorage() ? window.localStorage.getItem(key) : null;
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (isWeb) {
      if (hasLocalStorage()) window.localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (isWeb) {
      if (hasLocalStorage()) window.localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

// Kredensial dibaca dari .env (tidak boleh di-hardcode)
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = supabaseUrl !== "" && supabaseAnonKey !== "";

// Satu client untuk seluruh aplikasi (singleton)
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key",
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true, // access token diperbarui otomatis
      persistSession: true, // sesi bertahan setelah app ditutup
      detectSessionInUrl: false, // wajib false di React Native
    },
  }
);

// Hemat baterai: refresh token hanya saat app aktif (foreground)
if (!isWeb) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
