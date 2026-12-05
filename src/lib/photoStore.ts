// Penyimpan sementara foto hasil kamera.
// Layar kamera menyimpan URI foto di sini, lalu layar jual mengambilnya
// saat layar itu kembali aktif (fokus).
let pendingPhotoUri: string | null = null;

export function setPendingPhoto(uri: string): void {
  pendingPhotoUri = uri;
}

// Ambil lalu kosongkan, supaya foto yang sama tidak terpakai dua kali
export function takePendingPhoto(): string | null {
  const uri = pendingPhotoUri;
  pendingPhotoUri = null;
  return uri;
}
