
import { categories } from "@/constants/data";
import { styles } from "@/constants/styles";
import { Category } from "@/constants/types";
import { useAuth } from "@/context/AuthContext";
import { notifyProductPosted } from "@/lib/notificationService";
import { takePendingPhoto } from "@/lib/photoStore";
import { createProduct } from "@/services/productService";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";


export default function Sell() {
  const router = useRouter();
  const { user } = useAuth();

  
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<Category>(categories[0]);
  const [condition, setCondition] = useState("Baik");
  const [saving, setSaving] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [locLoading, setLocLoading] = useState(false);

  
  useFocusEffect(
    useCallback(() => {
      const uri = takePendingPhoto();
      if (uri) setPhotoUri(uri);
    }, [])
  );

  

  // (a) Kamera: pindah ke layar kamera (izin kamera diurus di sana)
  function takePhotoFromCamera() {
    router.push("/camera");
  }

  // (b) Galeri: expo-image-picker
  async function pickFromGallery() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Izin galeri ditolak", "Izinkan akses galeri lewat Pengaturan untuk memilih foto.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    // Sama seperti document picker: periksa dulu apakah user membatalkan
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  // (c) Lokasi: expo-location untuk titik COD
  async function getCodLocation() {
    setLocLoading(true);
    try {
      // 1. Minta izin
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();

      // 2. Periksa status izin
      if (status !== "granted") {
        if (canAskAgain) {
          Alert.alert("Izin lokasi ditolak", "Izin lokasi dibutuhkan untuk menentukan titik COD.");
        } else {
          Alert.alert("Izin lokasi diblokir", "Aktifkan izin lokasi lewat Pengaturan.", [
            { text: "Buka Pengaturan", onPress: () => Linking.openSettings() },
            { text: "Tutup", style: "cancel" },
          ]);
        }
        return;
      }

      // 3. Ambil posisi perangkat lalu simpan ke state
      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(current);

      // 4. Ubah koordinat jadi nama tempat (boleh gagal, tidak fatal)
      try {
        const [place] = await Location.reverseGeocodeAsync(current.coords);
        const parts = [place?.name, place?.district, place?.city].filter(Boolean);
        setPlaceName(parts.length > 0 ? parts.join(", ") : null);
      } catch {
        setPlaceName(null);
      }
    } catch {
      Alert.alert("Gagal", "Lokasi tidak dapat diambil. Pastikan GPS aktif.");
    } finally {
      setLocLoading(false);
    }
  }

  // (d) Simpan ke Supabase + getaran sebagai umpan balik (expo-haptics)
  async function handleSubmit() {
    if (saving) return; // cegah klik ganda

    const priceNumber = Number(price.replace(/\D/g, ""));
    if (!title.trim() || !priceNumber) {
      Alert.alert("Lengkapi data", "Nama barang dan harga (angka) wajib diisi.");
      return;
    }
    if (!user) {
      Alert.alert("Belum login", "Silakan login terlebih dahulu.");
      return;
    }

    setSaving(true);
    try {
      const created = await createProduct({
        userId: user.id,
        sellerName: (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "Mahasiswa UMM",
        title: title.trim(),
        price: priceNumber,
        category,
        condition,
        photoUri,
        codName: placeName,
        codLat: location?.coords.latitude ?? null,
        codLng: location?.coords.longitude ?? null,
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            const notifError = await notifyProductPosted(created.id, title.trim());
      if (notifError) Alert.alert("Notifikasi tidak muncul", notifError);
      await notifyProductPosted(created.id, title.trim()); // Modul 6: notifikasi lokal
      Alert.alert("Berhasil", `${title} berhasil diposting!`, [
        { text: "OK", onPress: () => router.push("/") },
      ]);
    } catch (e) {
      Alert.alert("Gagal menyimpan", e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

  // 2.3 MAIN RENDER SECTION
  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.sectionTitle}>Nama barang</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Contoh: Kalkulus Jilid 2" />

      <Text style={styles.sectionTitle}>Harga (Rp)</Text>
      <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="50000" />

      {/* KATEGORI DAN KONDISI */}
      <Text style={styles.sectionTitle}>Kategori</Text>
      <View style={styles.chipRow}>
        {categories.map((c) => (
          <Pressable key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Kondisi</Text>
      <View style={styles.chipRow}>
        {["Seperti baru", "Baik", "Layak pakai"].map((c) => (
          <Pressable key={c} style={[styles.chip, condition === c && styles.chipActive]} onPress={() => setCondition(c)}>
            <Text style={[styles.chipText, condition === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      {/* FOTO BARANG */}
      <Text style={styles.sectionTitle}>Foto barang</Text>
      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          style={{ width: "100%", height: 200, borderRadius: 10, marginBottom: 8 }}
          resizeMode="cover"
        />
      )}
      <Pressable style={styles.outlineButton} onPress={takePhotoFromCamera}>
        <Text style={styles.buttonText}>Ambil foto (kamera)</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={pickFromGallery}>
        <Text style={styles.buttonText}>Pilih dari galeri</Text>
      </Pressable>

      {/* TITIK COD */}
      <Text style={styles.sectionTitle}>Titik COD</Text>
      <Pressable style={[styles.outlineButton, locLoading && { opacity: 0.6 }]} onPress={getCodLocation} disabled={locLoading}>
        {locLoading ? (
          <ActivityIndicator color="#14213D" />
        ) : (
          <Text style={styles.buttonText}>Gunakan lokasi saya</Text>
        )}
      </Pressable>
      {location && (
        <View style={styles.statBox}>
          {placeName && <Text style={styles.statValue}>{placeName}</Text>}
          <Text style={styles.statLabel}>Latitude: {location.coords.latitude}</Text>
          <Text style={styles.statLabel}>Longitude: {location.coords.longitude}</Text>
          <Text style={styles.statLabel}>Akurasi: {location.coords.accuracy?.toFixed(1) ?? "-"} meter</Text>
        </View>
      )}

      <Pressable style={[styles.button, saving && { opacity: 0.6 }]} onPress={handleSubmit} disabled={saving}>
        {saving ? <ActivityIndicator color="#14213D" /> : <Text style={styles.buttonText}>Posting</Text>}
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={() => router.back()}>
        <Text style={styles.buttonText}>Batal</Text>
      </Pressable>
    </ScrollView>
  );
}