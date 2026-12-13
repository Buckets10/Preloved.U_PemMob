# Struktur Aplikasi — Preloved.U Mobile (Expo / React Native)

Peta folder `src/` untuk memudahkan navigasi kode:

| Folder | Isi |
|---|---|
| `src/app/(auth)/` | Halaman autentikasi: `login.tsx` (+ layout grup) |
| `src/app/(app)/` | Halaman utama aplikasi: `index.tsx` (daftar barang), `detail.tsx`, `sell.tsx` (jual), `camera.tsx` (foto barang) |
| `src/context/` | `AuthContext.tsx` — state sesi pengguna (login/logout, token) |
| `src/services/` | `productService.ts` — panggilan data produk |
| `src/lib/` | `supabase.ts` (client backend), `tokenManager.ts` (penyimpanan token), `photoStore.ts` (penyimpanan foto) |

Routing memakai file-based routing Expo Router: grup `(auth)` dan `(app)` masing-masing punya `_layout.tsx` sendiri.
