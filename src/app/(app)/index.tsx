import TokenVault from "@/components/TokenVault";
import { categories, formatPrice } from "@/constants/data";
import { styles } from "@/constants/styles";
import { Category, Product } from "@/constants/types";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/context/FavoritesContext";
import { fetchProducts } from "@/services/productService";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, Pressable, Text, TextInput, View } from "react-native";

type SortOption = "terbaru" | "termurah" | "termahal";

export default function Index() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const displayName = (user?.user_metadata?.full_name as string | undefined) ?? user?.email;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | "Semua" | "Favorit">("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("terbaru");
  const [filtered, setFiltered] = useState<Product[]>([]);

  // Ambil data dari API saat halaman pertama kali dibuka
  useFocusEffect(
    useCallback(() => {
      fetchProducts()
        .then((data) => {
          setProducts(data);
          setError(null);
        })
        .catch((err) => setError(String(err)))
        .finally(() => setLoading(false));
    }, [])
  );

  // Filter ulang kalau kategori, pencarian, favorit, atau urutan berubah
  useEffect(() => {
    const kata = searchQuery.trim().toLowerCase();
    let hasil = selectedCategory === "Semua"
      ? products
      : products.filter((p) => p.category === selectedCategory);

    if (selectedCategory === "Favorit") {
      hasil = products.filter((p) => isFavorite(p.id));
    }

    if (kata !== "") {
      hasil = hasil.filter(
        (p) =>
          p.title.toLowerCase().includes(kata) ||
          p.seller.toLowerCase().includes(kata) ||
          p.condition.toLowerCase().includes(kata)
      );
    }

    if (sortBy === "termurah") {
      hasil = [...hasil].sort((a, b) => a.price - b.price);
    } else if (sortBy === "termahal") {
      hasil = [...hasil].sort((a, b) => b.price - a.price);
    }

    setFiltered(hasil);
  }, [selectedCategory, searchQuery, sortBy, products, isFavorite]);

  const handleBuy = (item: Product) => {
    Alert.alert("Tertarik?", `${item.title} dijual oleh ${item.seller}`);
  };

  let totalValue = 0;
  for (let i = 0; i < filtered.length; i++) {
    totalValue = totalValue + filtered[i].price;
  }

  const renderProductCard = (item: Product) => (
        <View style={styles.card}>
      <Pressable
        style={{ position: "absolute", top: 10, right: 10, padding: 6 }}
        onPress={() => toggleFavorite(item.id)}
        hitSlop={8}
      >
        <Ionicons
          name={isFavorite(item.id) ? "heart" : "heart-outline"}
          size={24}
          color={isFavorite(item.id) ? "#E11D48" : "#9CA3AF"}
        />
      </Pressable>
      {item.photoUrl && (
        <Image
          source={{ uri: item.photoUrl }}
          style={{ width: "100%", height: 160, borderRadius: 10, marginBottom: 8 }}
          resizeMode="cover"
        />
      )}
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardPrice}>{formatPrice(item.price)}</Text>
      <Text style={styles.cardInfo}>
        {item.category} - {item.condition}
      </Text>
      <Text style={styles.cardInfo}>
        Penjual: {item.seller} {item.faculty ? "(" + item.faculty + ")" : "(umum)"}
      </Text>
      <Pressable
        style={styles.button}
        onPress={() =>
          router.push({ pathname: "/detail", params: { id: item.id } })
        }
      >
        <Text style={styles.buttonText}>Lihat detail</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={() => handleBuy(item)}>
        <Text style={styles.buttonText}>Tanya penjual</Text>
      </Pressable>
    </View>
  );

    const header = (
    <View>
      <Ionicons name="cart" size={40} color="#FCA311" />
      <Text style={styles.title}>Preloved.U</Text>
      <Text style={styles.subtitle}>Barang bekas mahasiswa, harga ramah kantong</Text>

      <View style={styles.statBox}>
        <Text style={styles.statLabel}>Masuk sebagai</Text>
        <Text style={styles.statValue}>{displayName}</Text>
        <Text style={styles.statLabel}>{user?.email}</Text>
      </View>
      <Pressable style={styles.outlineButton} onPress={signOut}>
        <Text style={styles.buttonText}>Keluar</Text>
      </Pressable>

      <TokenVault />

      <Pressable style={styles.outlineButton} onPress={() => router.push("/local")}>
        <Text style={styles.buttonText}>🔔 Notifikasi lokal & terjadwal</Text>
      </Pressable>
      <Pressable style={styles.outlineButton} onPress={() => router.push("/push")}>
        <Text style={styles.buttonText}>📡 Push token & remote push</Text>
      </Pressable>

      <View style={styles.statBox}>
        <Text style={styles.statValue}>{filtered.length} barang</Text>
        <Text style={styles.statLabel}>Total nilai: {formatPrice(totalValue)}</Text>
      </View>

      <Pressable style={styles.button} onPress={() => router.push("/sell")}>
        <Text style={styles.buttonText}>+ Jual barang</Text>
      </Pressable>

      <Text style={styles.sectionTitle}>Kategori</Text>
      <View style={styles.chipRow}>
        {(["Semua", "Favorit", ...categories] as const).map((cat) => (
          <Pressable
            key={cat}
            style={[styles.chip, selectedCategory === cat && styles.chipActive]}
            onPress={() => setSelectedCategory(cat as Category | "Semua" | "Favorit")}
          >
            <Text style={[styles.chipText, selectedCategory === cat && styles.chipTextActive]}>
              {cat === "Favorit" ? "♥ Favorit" : cat}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Cari</Text>
      <TextInput
        style={styles.searchInput}
        placeholder="Cari nama barang, penjual, atau kondisi..."
        placeholderTextColor="#9CA3AF"
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
      />

      <Text style={styles.sectionTitle}>Urutkan</Text>
      <View style={styles.chipRow}>
        {(["terbaru", "termurah", "termahal"] as const).map((opt) => (
          <Pressable
            key={opt}
            style={[styles.chip, sortBy === opt && styles.chipActive]}
            onPress={() => setSortBy(opt)}
          >
            <Text style={[styles.chipText, sortBy === opt && styles.chipTextActive]}>
              {opt}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Semua barang</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Gagal memuat</Text>
        <Text style={styles.cardInfo}>{error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={filtered}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => renderProductCard(item)}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text style={styles.emptyText}>
          Tidak ada barang yang cocok. Coba ubah kata kunci atau kategori.
        </Text>
      }
    />
  );
}


