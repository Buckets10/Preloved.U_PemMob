// Modul 6 — Layanan notifikasi (local + remote push)
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export const ANDROID_CHANNEL_ID = "default";

// 2.1 Foreground handler: tanpa ini banner TIDAK muncul saat app terbuka
export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// 3.2 Android Notification Channel (wajib Android 8.0+)
export async function setupAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: "Preloved.U",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#FCA311",
  });
}

// 3.3 Izin notifikasi (dipakai local maupun remote)
export async function ensureNotificationPermission(): Promise<boolean> {
  await setupAndroidChannel();
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  if (!existing.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

// 3.1–3.3 Registrasi Push Token: perangkat fisik -> channel -> izin -> token
export async function registerForPushNotificationsAsync(): Promise<string> {
  if (!Device.isDevice) {
    throw new Error("Push token hanya bisa diambil di perangkat fisik (bukan emulator).");
  }

  const granted = await ensureNotificationPermission();
  if (!granted) {
    throw new Error("Izin notifikasi ditolak. Aktifkan lewat Pengaturan perangkat.");
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    throw new Error("projectId EAS tidak ditemukan. Jalankan `npx eas-cli init` dulu.");
  }

  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}

// 2.2 Local notifications
export type NotificationData = { screen?: string; id?: string; [key: string]: unknown };

// trigger: null -> muncul langsung
export async function showInstantNotification(
  title: string,
  body: string,
  data: NotificationData = {}
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: null,
  });
}

// Muncul setelah N detik. Mengembalikan notificationId (untuk dibatalkan nanti)
export async function scheduleInSeconds(
  seconds: number,
  title: string,
  body: string,
  data: NotificationData = {}
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: ANDROID_CHANNEL_ID,
    },
  });
}

// Codelab 1: alarm harian pada jam tertentu
export async function scheduleDaily(
  hour: number,
  minute: number,
  title: string,
  body: string,
  data: NotificationData = {}
): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: ANDROID_CHANNEL_ID,
    },
  });
}

// Codelab 2: batalkan SATU notifikasi memakai ID-nya (bukan cancelAll)
export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function countScheduled(): Promise<number> {
  return (await Notifications.getAllScheduledNotificationsAsync()).length;
}

// Dipakai fitur jual. Mengembalikan null bila sukses, atau pesan error bila gagal.
export async function notifyProductPosted(productId: string, title: string): Promise<string | null> {
  try {
    if (!(await ensureNotificationPermission())) {
      return "Izin notifikasi belum aktif di perangkat.";
    }
    const id = await scheduleInSeconds(2, "Barang kamu sudah tayang 🎉", `${title} sudah bisa dilihat pembeli.`, {
      screen: "/detail",
      id: productId,
    });
    console.log("Notifikasi posting dijadwalkan, ID:", id);
    return null;
  } catch (e) {
    console.warn("notifyProductPosted gagal:", e);
    return e instanceof Error ? e.message : "Notifikasi gagal dijadwalkan.";
  }
}