import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Kunci tempat JWT access token disimpan di brankas terenkripsi
const TOKEN_KEY = "preloved_access_token";

const isWeb = Platform.OS === "web";
const hasLocalStorage = () => typeof window !== "undefined" && !!window.localStorage;

// 1. SIMPAN token (terenkripsi di iOS Keychain / Android Keystore)
export async function saveAuthToken(token: string): Promise<void> {
  if (isWeb) {
    if (hasLocalStorage()) window.localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// 2. AMBIL token yang tersimpan (null jika belum ada)
export async function getAuthToken(): Promise<string | null> {
  if (isWeb) return hasLocalStorage() ? window.localStorage.getItem(TOKEN_KEY) : null;
  return SecureStore.getItemAsync(TOKEN_KEY);
}

// 3. HAPUS token
export async function deleteAuthToken(): Promise<void> {
  if (isWeb) {
    if (hasLocalStorage()) window.localStorage.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
