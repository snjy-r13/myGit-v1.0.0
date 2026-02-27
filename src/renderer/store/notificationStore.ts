import { create } from 'zustand';

interface Notification {
    id: string;
    repository: { full_name: string };
    subject: { title: string; type: string; url: string };
    reason: string;
    unread: boolean;
    updated_at: string;
}

interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    isLoading: boolean;
    filter: 'all' | 'participating' | 'subscribed' | 'mention';

    setNotifications: (notifications: Notification[]) => void;
    setUnreadCount: (count: number) => void;
    setLoading: (loading: boolean) => void;
    setFilter: (filter: NotificationState['filter']) => void;
    markAsRead: (id: string) => void;
    markAllRead: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
    notifications: [],
    unreadCount: 0,
    isLoading: false,
    filter: 'all',

    setNotifications: (notifications) =>
        set({ notifications, unreadCount: notifications.filter((n) => n.unread).length }),
    setUnreadCount: (unreadCount) => set({ unreadCount }),
    setLoading: (isLoading) => set({ isLoading }),
    setFilter: (filter) => set({ filter }),
    markAsRead: (id) =>
        set((s) => ({
            notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
            unreadCount: Math.max(0, s.unreadCount - 1),
        })),
    markAllRead: () =>
        set((s) => ({
            notifications: s.notifications.map((n) => ({ ...n, unread: false })),
            unreadCount: 0,
        })),
}));
