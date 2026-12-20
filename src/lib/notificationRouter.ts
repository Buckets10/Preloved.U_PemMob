// Codelab 3 — Notification -> Response -> Payload -> Screen -> Router
import type { Href, useRouter } from "expo-router";

// Tipe router diambil langsung dari hook useRouter, jadi selalu cocok dengan versi Expo Router
type AppRouter = ReturnType<typeof useRouter>;

// Hanya layar ini yang boleh dituju dari payload notifikasi
const ALLOWED_SCREENS = ["/", "/detail", "/sell", "/local", "/push"] as const;
type AllowedScreen = (typeof ALLOWED_SCREENS)[number];

const HOME: AllowedScreen = "/";

function isAllowed(s: unknown): s is AllowedScreen {
  return typeof s === "string" && (ALLOWED_SCREENS as readonly string[]).includes(s);
}

// Baca payload lalu arahkan user; fallback ke beranda bila tujuan kosong/tidak valid
export function routeToScreen(router: AppRouter, data: Record<string, unknown> | undefined): void {
  const screen = isAllowed(data?.screen) ? data.screen : HOME;

  if (screen === "/detail") {
    const id = data?.id;
    if (typeof id === "string" && id) {
      router.push({ pathname: "/detail", params: { id } } as Href);
    } else {
      router.push(HOME as Href);
    }
    return;
  }
  router.push(screen as Href);
}