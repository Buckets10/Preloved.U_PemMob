# Catatan Menjalankan Aplikasi

## Prasyarat
- Node.js LTS, npm
- Aplikasi Expo Go di HP (Android/iOS), atau emulator Android

## Menjalankan
```bash
npm install
npx expo start
```
Scan QR dengan Expo Go, atau tekan `a` untuk emulator Android.

## Troubleshooting umum
- **Cache bundler macet**: `npx expo start --clear`
- **Koneksi backend (Supabase)**: konfigurasi ada di `src/lib/supabase.ts`
- **Token sesi bermasalah**: logout lalu login ulang; token dikelola `src/lib/tokenManager.ts`
- **Kamera tidak muncul**: pastikan izin kamera diberikan; modul `expo-camera`
