import { styles } from "@/constants/styles";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
} from "react-native";

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (loading) return; // cegah submit ganda

    const cleanEmail = email.trim(); // buang spasi tak terlihat dari keyboard
    const cleanName = name.trim();

    if (!cleanEmail || !password || (isRegistering && !cleanName)) {
      Alert.alert("Lengkapi data", "Semua kolom wajib diisi.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Password terlalu pendek", "Minimal 6 karakter.");
      return;
    }
    if (!isSupabaseConfigured) {
      Alert.alert("Supabase belum diatur", "Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY di file .env.");
      return;
    }

    setLoading(true);
    try {
      if (isRegistering) {
        // MODE DAFTAR: nama disimpan sebagai metadata user
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: cleanName } },
        });
        if (error) throw error;

        if (data.session) {
          Alert.alert("Berhasil", "Akun dibuat. Selamat datang di Preloved.U!");
        } else {
          // Terjadi jika "Confirm email" di Supabase masih aktif
          Alert.alert("Cek email kamu", "Klik link verifikasi yang dikirim ke email, lalu login.");
          setIsRegistering(false);
        }
      } else {
        // MODE LOGIN: perpindahan layar diurus route guard otomatis
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
      }
    } catch (e) {
      Alert.alert("Gagal", e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false); // tombol aktif lagi
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingTop: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Preloved.U</Text>
        <Text style={styles.subtitle}>
          {isRegistering ? "Buat akun baru" : "Masuk untuk mulai jual-beli"}
        </Text>

        {isRegistering && (
          <>
            <Text style={styles.sectionTitle}>Nama</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nama lengkap"
              editable={!loading}
            />
          </>
        )}

        <Text style={styles.sectionTitle}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="nama@webmail.umm.ac.id"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <Text style={styles.sectionTitle}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Min. 6 karakter"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <Pressable style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleAuth} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#14213D" />
          ) : (
            <Text style={styles.buttonText}>{isRegistering ? "Daftar" : "Masuk"}</Text>
          )}
        </Pressable>

        <Pressable style={styles.outlineButton} onPress={() => setIsRegistering(!isRegistering)} disabled={loading}>
          <Text style={styles.buttonText}>
            {isRegistering ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
