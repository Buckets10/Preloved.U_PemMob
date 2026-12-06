import { styles } from "@/constants/styles";
import { useAuth } from "@/context/AuthContext";
import { deleteAuthToken, getAuthToken, saveAuthToken } from "@/lib/tokenManager";
import { useEffect, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

// Menampilkan dan mengelola JWT access token yang tersimpan di SecureStore
export default function TokenVault() {
  const { session } = useAuth();
  const [storedToken, setStoredToken] = useState<string | null>(null);
  const [message, setMessage] = useState("Belum ada token dimuat.");

  // Muat token yang sudah tersimpan saat komponen pertama tampil
  useEffect(() => {
    getAuthToken()
      .then((token) => {
        setStoredToken(token);
        setMessage(token ? "Token dimuat dari penyimpanan." : "Belum ada token tersimpan.");
      })
      .catch(() => setMessage("Gagal membaca token."));
  }, []);

  const handleSave = async () => {
    if (!session?.access_token) {
      Alert.alert("Tidak ada token", "Tidak ada sesi aktif untuk disimpan.");
      return;
    }
    try {
      await saveAuthToken(session.access_token);
      setStoredToken(session.access_token);
      setMessage("Token berhasil disimpan.");
    } catch {
      setMessage("Gagal menyimpan token.");
    }
  };

  const handleLoad = async () => {
    try {
      const token = await getAuthToken();
      setStoredToken(token);
      setMessage(token ? "Token berhasil diambil." : "Tidak ada token tersimpan.");
    } catch {
      setMessage("Gagal mengambil token.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAuthToken();
      setStoredToken(null);
      setMessage("Token dihapus dari penyimpanan.");
    } catch {
      setMessage("Gagal menghapus token.");
    }
  };

    return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>Token Vault</Text>
      <Text style={styles.statLabel}>{message}</Text>

      <Text style={[styles.statLabel, { marginTop: 8 }]}>JWT Access Token tersimpan:</Text>
      <Text selectable style={{ fontSize: 10, color: "white", marginVertical: 6 }}>
        {storedToken ?? "(kosong)"}
      </Text>

      <Pressable style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Simpan Token</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={handleLoad}>
        <Text style={[styles.buttonText, { color: "white" }]}>Ambil Token</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={handleDelete}>
        <Text style={[styles.buttonText, { color: "white" }]}>Hapus Token</Text>
      </Pressable>
    </View>
  );
}
