import { create } from "zustand";
import type { Notification } from "@/types/notification";
import { generateNotifications } from "@/api/handlers/notifications.api";

interface NotificationState {
  notifications: Notification[];
  initialized: boolean;
  hydrate: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  initialized: false,
  hydrate: () => {
    if (get().initialized) return;
    set({ notifications: generateNotifications(), initialized: true });
  },
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
  addNotification: (notification) =>
    set((state) => ({ notifications: [notification, ...state.notifications] })),
  removeNotification: (id) =>
    set((state) => ({ notifications: state.notifications.filter((n) => n.id !== id) })),
}));
