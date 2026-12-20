// 4.2 Listener notifikasi: cold start, foreground, dan tap dari tray
import { useAuth } from "@/context/AuthContext";
import { routeToScreen } from "@/lib/notificationRouter";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

export default function NotificationListeners() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  // Payload yang menunggu sampai sesi login siap
  const pendingData = useRef<Record<string, unknown> | null>(null);
  const handledIds = useRef<Set<string>>(new Set()); // cegah rute ganda

  const handleResponse = useCallback(
    (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const id = response.notification.request.identifier;
      if (handledIds.current.has(id)) return;
      handledIds.current.add(id);

      const data = response.notification.request.content.data as Record<string, unknown>;
      if (user) routeToScreen(router, data);
      else pendingData.current = data ?? {};
    },
    [router, user]
  );

  // 1. Cold start: app mati total lalu dibuka dari tap notifikasi
  useEffect(() => {
    Notifications.getLastNotificationResponseAsync().then(handleResponse);
  }, [handleResponse]);

  // 2 + 3. Listener foreground & tap dari tray; 4. cleanup dengan .remove()
  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener((n) => {
      console.log("Notifikasi diterima (foreground):", n.request.content.title);
    });
    const responseSub = Notifications.addNotificationResponseReceivedListener(handleResponse);
    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [handleResponse]);

  // Lepas payload yang tertahan setelah user berhasil login
  useEffect(() => {
    if (!isLoading && user && pendingData.current) {
      const data = pendingData.current;
      pendingData.current = null;
      routeToScreen(router, data);
    }
  }, [isLoading, user, router]);

  return null;
}