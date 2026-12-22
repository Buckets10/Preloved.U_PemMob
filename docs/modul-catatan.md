# Catatan Pengerjaan Modul — Preloved.U (PemMob)

Ringkasan progres pengerjaan aplikasi mobile Preloved-U (Expo / React Native).

## Modul 4 — Fitur autentikasi & state pengguna
- Struktur state pengguna memakai `src/context` (AuthContext).
- Layanan API di `src/services` untuk login/registrasi.
- Validasi form dan penanganan error di sisi client.

## Modul 5 — Pengembangan fitur lanjutan
- Penyimpanan data & akses API di `src/lib`.
- Komponen UI di `src/components` dan halaman di `src/app` (file-based routing).
- Perbaikan minor dan penyesuaian konfigurasi aplikasi.

## Modul 6 — Notification (lokal & push)
- Layar `local.tsx` untuk notifikasi lokal & terjadwal.
- Layar `push.tsx` untuk push token & remote push.
- Handler foreground di `src/lib/notificationService.ts`, listener global di `src/components/NotificationListeners.tsx`.

## Modul 7 — Penyempurnaan fitur & pengujian
- Pencarian barang (nama, penjual, kondisi) dan urutan harga (termurah/termahal) di halaman utama, lengkap dengan empty state.
- Fitur barang favorit: `FavoritesContext` (tersimpan di SecureStore, kunci `favorites`), tombol hati pada kartu barang, dan chip filter "♥ Favorit".
- CI (GitHub Actions): `tsc --noEmit` untuk type checking pada setiap push & PR (`.github/workflows/ci.yml`).
- Verifikasi lokal: `npx tsc --noEmit` lolos tanpa error baru; eslint masih menyimpan 7 temuan lama (di luar cakupan modul ini).

## Cara menjalankan
```bash
npm install
npx expo start
```
