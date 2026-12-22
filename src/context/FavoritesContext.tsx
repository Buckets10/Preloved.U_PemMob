import * as SecureStore from "expo-secure-store";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

/**
 * FavoritesContext: daftar id barang favorit pengguna.
 * Disimpan di SecureStore (kunci "favorites") supaya tetap ada setelah app ditutup.
 */
interface FavoritesContextType {
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextType>({
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
});

const STORAGE_KEY = "favorites";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [siap, setSiap] = useState(false);

  // Muat daftar favorit yang tersimpan saat app dibuka
  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((isi) => {
        if (isi) {
          try {
            const arr = JSON.parse(isi);
            if (Array.isArray(arr)) setFavorites(arr.filter((x) => typeof x === "string"));
          } catch {
            // data rusak -> mulai dari kosong
          }
        }
      })
      .finally(() => setSiap(true));
  }, []);

  const toggleFavorite = (id: string) => {
    if (!siap) return;
    setFavorites((lama) => {
      const baru = lama.includes(id) ? lama.filter((x) => x !== id) : [...lama, id];
      SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(baru)).catch(() => {});
      return baru;
    });
  };

  const isFavorite = (id: string) => favorites.includes(id);

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

// Hook supaya layar mana pun cukup memanggil useFavorites()
export const useFavorites = () => useContext(FavoritesContext);
