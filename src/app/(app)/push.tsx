import { styles } from "@/constants/styles";
import { registerForPushNotificationsAsync } from "@/lib/notificationService";
import * as Clipboard from "expo-clipboard";
import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from "react-native";

export default function Push() {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Belum terdaftar.");
  const [lastReceived, setLastReceived] = useState<string>("(belum ada)");

  // Tampilkan notifikasi yang masuk saat layar ini terbuka (foreground)
  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener((n) => {
      const { title, body, data } = n.request.content;
      setLastReceived(`${title ?? "-"}\n${body ?? "-"}\nData: ${JSON.stringify(data)}`);
    });
    return () => sub.remove();
  }, []);

  async function handleRegister() {
    setLoading(true);
    setStatus("Mendaftarkan perangkat...");
    try {
      const token = await registerForPushNotificationsAsync();
      setExpoPushToken(token);
      setStatus("Terdaftar. Token siap dipakai.");
    } catch (e) {
      setExpoPushToken(null);
      setStatus(e instanceof Error ? e.message : "Registrasi gagal.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!expoPushToken) return;
    await Clipboard.setStringAsync(expoPushToken);
    Alert.alert("Disalin", "Token disalin ke clipboard.");
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Push Token</Text>
      <Text style={styles.subtitle}>Alamat perangkat untuk menerima remote push.</Text>

      <View style={styles.statBox}>
        <Text style={styles.statValue}>Status</Text>
        <Text style={styles.statLabel}>{status}</Text>
        <Text style={[styles.statLabel, { marginTop: 8 }]}>ExponentPushToken:</Text>
        <Text selectable style={{ fontSize: 12, color: "white", marginVertical: 6 }}>
          {expoPushToken ?? "(belum ada)"}
        </Text>
      </View>

      <Pressable style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#14213D" /> : <Text style={styles.buttonText}>Daftarkan & ambil token</Text>}
      </Pressable>
      <Pressable style={[styles.outlineButton, !expoPushToken && { opacity: 0.5 }]} onPress={handleCopy} disabled={!expoPushToken}>
        <Text style={styles.buttonText}>Salin token</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Uji remote push</Text>
      <View style={styles.card}>
        <Text style={styles.cardInfo}>1. Jalankan di perangkat fisik, tekan "Daftarkan & ambil token", lalu salin.</Text>
        <Text style={styles.cardInfo}>2. Buka https://expo.dev/notifications di browser komputer.</Text>
        <Text style={styles.cardInfo}>3. Tempel token, isi Title & Body, lalu Data (JSON), misalnya:</Text>
        <Text selectable style={[styles.cardInfo, { color: "#14213D", fontWeight: "bold" }]}>
          {'{"screen": "/detail", "id": "1"}'}
        </Text>
        <Text style={styles.cardInfo}>4. Tekan "Send Notification". Ketuk notifikasi untuk menguji routing.</Text>
      </View>

      <Text style={styles.sectionTitle}>Notifikasi terakhir (foreground)</Text>
      <View style={styles.statBox}>
        <Text selectable style={styles.statLabel}>{lastReceived}</Text>
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}