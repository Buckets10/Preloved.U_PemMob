import { Stack } from "expo-router";

// Layout untuk halaman privat (hanya bisa diakses setelah login)
export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Preloved.U" }} />
      <Stack.Screen name="detail" options={{ title: "Detail Barang" }} />
      <Stack.Screen name="sell" options={{ title: "Jual Barang" }} />
      <Stack.Screen name="camera" options={{ title: "Foto Barang" }} />
      <Stack.Screen name="local" options={{ title: "Notifikasi Lokal" }} />
      <Stack.Screen name="push" options={{ title: "Push Token" }} />
    </Stack>
  );
}