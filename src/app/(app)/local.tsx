import { styles } from "@/constants/styles";
import {
  cancelNotification,
  countScheduled,
  ensureNotificationPermission,
  scheduleDaily,
  scheduleInSeconds,
  showInstantNotification,
} from "@/lib/notificationService";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";

export default function LocalNotifications() {
  const [lastId, setLastId] = useState<string | null>(null);
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [dailyId, setDailyId] = useState<string | null>(null);
  const [hour, setHour] = useState("19");
  const [minute, setMinute] = useState("00");
  const [scheduledCount, setScheduledCount] = useState(0);
  const [log, setLog] = useState("Belum ada aksi.");

  const refreshCount = async () => setScheduledCount(await countScheduled());

  useEffect(() => {
    refreshCount();
  }, []);

  async function guard(): Promise<boolean> {
    const ok = await ensureNotificationPermission();
    if (!ok) Alert.alert("Izin ditolak", "Aktifkan izin notifikasi lewat Pengaturan perangkat.");
    return ok;
  }

  async function sendInstant() {
    if (!(await guard())) return;
    await showInstantNotification("Halo dari Preloved.U 👋", "Ini notifikasi lokal instan (trigger: null).");
    setLog("Notifikasi instan dikirim.");
  }

  async function scheduleFiveSeconds() {
    if (!(await guard())) return;
    const id = await scheduleInSeconds(5, "Barang baru ⏰", "Notifikasi terjadwal 5 detik. Ketuk untuk buka beranda.", {
      screen: "/",
    });
    setLastId(id);
    setLog(`Terjadwal 5 detik. ID: ${id}`);
    refreshCount();
  }

  // Codelab 1: alarm harian
  async function scheduleDailyAlarm() {
    const h = Number(hour);
    const m = Number(minute);
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      Alert.alert("Waktu tidak valid", "Jam 0–23 dan menit 0–59.");
      return;
    }
    if (!(await guard())) return;
    if (dailyId) await cancelNotification(dailyId);
    const id = await scheduleDaily(h, m, "Cek barang preloved 🛍️", "Waktunya lihat barang bekas terbaru!", {
      screen: "/",
    });
    setDailyId(id);
    setLog(`Alarm harian ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} aktif. ID: ${id}`);
    refreshCount();
  }

  // Codelab 2: simpan ID saat menjadwalkan...
  async function scheduleCodReminder() {
    if (!(await guard())) return;
    const id = await scheduleInSeconds(30 * 60, "Janjian COD 30 menit lagi 📍", "Jangan lupa bertemu pembeli di titik COD.", {
      screen: "/sell",
    });
    setReminderId(id);
    setLog(`Pengingat COD (30 menit) dijadwalkan. ID: ${id}`);
    refreshCount();
  }

  // ...lalu batalkan HANYA notifikasi itu
  async function completeCodAndCancelReminder() {
    if (!reminderId) {
      Alert.alert("Belum ada pengingat", "Jadwalkan pengingat COD dulu.");
      return;
    }
    await cancelNotification(reminderId);
    setLog(`Pengingat ${reminderId} dibatalkan — tidak akan muncul.`);
    setReminderId(null);
    refreshCount();
  }

  async function cancelLast() {
    if (!lastId) return Alert.alert("Tidak ada", "Belum ada notifikasi 5 detik yang dijadwalkan.");
    await cancelNotification(lastId);
    setLog(`Notifikasi ${lastId} dibatalkan.`);
    setLastId(null);
    refreshCount();
  }

  async function cancelDaily() {
    if (!dailyId) return Alert.alert("Tidak ada", "Belum ada alarm harian.");
    await cancelNotification(dailyId);
    setLog("Alarm harian dibatalkan.");
    setDailyId(null);
    refreshCount();
  }

  async function cancelEverything() {
    await Notifications.cancelAllScheduledNotificationsAsync();
    setLastId(null);
    setReminderId(null);
    setDailyId(null);
    setLog("Semua notifikasi terjadwal dibatalkan.");
    refreshCount();
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Notifikasi Lokal</Text>
      <Text style={styles.subtitle}>Berjalan offline, dipicu oleh perangkat sendiri.</Text>

      <View style={styles.statBox}>
        <Text style={styles.statValue}>{scheduledCount} terjadwal</Text>
        <Text style={styles.statLabel}>{log}</Text>
      </View>

      <Text style={styles.sectionTitle}>Instan & tertunda</Text>
      <Pressable style={styles.button} onPress={sendInstant}>
        <Text style={styles.buttonText}>Kirim sekarang</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={scheduleFiveSeconds}>
        <Text style={styles.buttonText}>Jadwalkan 5 detik</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={cancelLast}>
        <Text style={styles.buttonText}>Batalkan yang 5 detik</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Alarm harian</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput style={[styles.input, { flex: 1 }]} value={hour} onChangeText={setHour} keyboardType="numeric" placeholder="Jam (0-23)" maxLength={2} />
        <TextInput style={[styles.input, { flex: 1 }]} value={minute} onChangeText={setMinute} keyboardType="numeric" placeholder="Menit (0-59)" maxLength={2} />
      </View>
      <Pressable style={styles.button} onPress={scheduleDailyAlarm}>
        <Text style={styles.buttonText}>Aktifkan alarm harian</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={cancelDaily}>
        <Text style={styles.buttonText}>Matikan alarm harian</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Pengingat COD</Text>
      <Pressable style={styles.button} onPress={scheduleCodReminder}>
        <Text style={styles.buttonText}>Ingatkan COD 30 menit lagi</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={completeCodAndCancelReminder}>
        <Text style={styles.buttonText}>COD selesai — batalkan pengingat</Text>
      </Pressable>

      <Pressable style={[styles.outlineButton, { marginBottom: 40 }]} onPress={cancelEverything}>
        <Text style={styles.buttonText}>Batalkan semua</Text>
      </Pressable>
    </ScrollView>
  );
}