/*
=====================================================
TABLE OF CONTENTS
1.1 IMPORTS SECTION
1.2 EXPORT DEFAULT FUNCTION
    2.1 STATE SECTION
    2.2 FUNCTION SECTION
    2.3 CONDITIONAL RENDERING (permission)
    2.4 MAIN RENDERING (CameraView)
1.3 STYLESHEET SECTION
=====================================================
*/

// 1.1 IMPORTS SECTION
import { setPendingPhoto } from "@/lib/photoStore";
import * as Haptics from "expo-haptics";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";

// 1.2 EXPORT DEFAULT FUNCTION
export default function CameraScreen() {
  const router = useRouter();

  // 2.1 STATE SECTION
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [taking, setTaking] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  // 2.2 FUNCTION SECTION
  // Ganti kamera depan <-> belakang
  function toggleFacing() {
    setFacing((current) => (current === "back" ? "front" : "back"));
  }

  // Ambil foto, simpan URI-nya, lalu kembali ke form jual
  async function takePhoto() {
    if (!cameraRef.current || taking) return;
    setTaking(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setPendingPhoto(photo.uri);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.back();
    } catch {
      Alert.alert("Gagal", "Foto tidak dapat diambil. Coba lagi.");
    } finally {
      setTaking(false);
    }
  }

  // 2.3 CONDITIONAL RENDERING
  // Status izin masih diperiksa
  if (!permission) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Text style={styles.message}>Memeriksa izin kamera...</Text>
      </View>
    );
  }

  // Izin belum diberikan
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Preloved.U membutuhkan akses kamera untuk memotret barang.</Text>
        <Pressable style={styles.permButton} onPress={requestPermission}>
          <Text style={styles.permButtonText}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  // 2.4 MAIN RENDERING
  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      <View style={styles.controls}>
        <Pressable style={styles.sideButton} onPress={toggleFacing}>
          <Text style={styles.sideText}>Ganti Kamera</Text>
        </Pressable>
        <Pressable style={[styles.shutter, taking && { opacity: 0.5 }]} onPress={takePhoto} disabled={taking}>
          {taking ? <ActivityIndicator color="#14213D" /> : <View style={styles.shutterInner} />}
        </Pressable>
        <Pressable style={styles.sideButton} onPress={() => router.back()}>
          <Text style={styles.sideText}>Batal</Text>
        </Pressable>
      </View>
    </View>
  );
}

// 1.3 STYLESHEET SECTION
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, backgroundColor: "#F4F6FA" },
  message: { textAlign: "center", color: "#14213D", marginVertical: 12, fontSize: 15 },
  permButton: { backgroundColor: "#FCA311", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  permButtonText: { color: "#14213D", fontWeight: "bold" },
  controls: {
    position: "absolute",
    bottom: 32,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  sideButton: { backgroundColor: "rgba(0,0,0,0.5)", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  sideText: { color: "#fff", fontWeight: "600" },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  shutterInner: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderColor: "#14213D" },
});
