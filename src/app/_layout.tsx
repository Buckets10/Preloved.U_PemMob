import NotificationListeners from "@/components/NotificationListeners";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { setupAndroidChannel, setupNotificationHandler } from "@/lib/notificationService";
import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

// Modul 6: handler foreground harus diset di level atas, di luar komponen
setupNotificationHandler();
setupAndroidChannel().catch(() => {});

// Penjaga rute: memutuskan user boleh ke mana berdasarkan status login
function NavigationGuard() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Rule 1: jangan redirect selagi cek sesi

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      router.replace("/login"); // Rule 2: belum login -> ke login
    } else if (user && inAuthGroup) {
      router.replace("/"); // Rule 3: sudah login -> ke beranda
    }
  }, [user, isLoading, segments, router]);

  // Spinner selama sesi dibaca, supaya layar login tidak berkedip
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F4F6FA" }}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <NavigationGuard />
        <NotificationListeners />
      </FavoritesProvider>
    </AuthProvider>
  );
}