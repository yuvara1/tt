import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { notificationService } from "../services";

const WS_URL =
  ((import.meta.env.VITE_API_BASE_URL || "/api") as string).replace(
    "/api",
    "",
  ) + "/ws";

type Notification = {
  id: string | number;
  title?: string;
  message?: string;
  body?: string;
  read?: boolean;
  createdAt?: string;
};

export function useNotifications(userId?: string | number | null) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const clientRef = useRef<Client | null>(null);

  const fetchNotifications = useCallback(async () => {
    if (!userId) return;

    try {
      const [notifRes, countRes] = await Promise.all([
        notificationService.getByUser(userId),
        notificationService.getUnreadCount(userId),
      ]);
      setNotifications(notifRes.data.data || []);
      setUnreadCount(countRes.data.data || 0);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    fetchNotifications();

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL) as any,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/notifications/${userId}`, (message) => {
          try {
            const notif = JSON.parse(message.body) as Notification;
            setNotifications((prev) => [notif, ...prev]);
            setUnreadCount((prev) => prev + 1);
          } catch {
            // ignore invalid messages
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
      }
    };
  }, [userId, fetchNotifications]);

  const markAsRead = useCallback(async (id: string | number) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!userId) return;
    await notificationService.markAllAsRead(userId);
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true })),
    );
    setUnreadCount(0);
  }, [userId]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    fetchNotifications,
  };
}
