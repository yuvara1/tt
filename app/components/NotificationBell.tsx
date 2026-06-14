import { useState } from "react";
import { Bell, CheckCircle, Clock3, X } from "lucide-react";

type Notification = {
  id: string | number;
  title?: string;
  message?: string;
  body?: string;
  read?: boolean;
  createdAt?: string;
};

type NotificationBellProps = {
  notifications: Notification[];
  unreadCount: number;
  onMarkAsRead: (id: string | number) => void;
  onMarkAllAsRead: () => void;
};

export default function NotificationBell({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
}: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((open) => !open)}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full bg-rose-500 border-2 border-[var(--card-bg)]" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-96 max-h-[360px] overflow-hidden rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--shadow-modal)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--card-border)]">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Notifications
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {unreadCount} unread
              </p>
            </div>
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="text-xs font-medium text-green-600 hover:text-green-700"
            >
              Mark all read
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-sm text-[var(--text-secondary)]">
                No notifications yet.
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={String(notification.id)}
                  className={`px-4 py-3 border-b border-[var(--card-border)] transition-colors ${
                    notification.read ? "bg-[var(--card-bg)]" : "bg-green-50/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {notification.title || "New notification"}
                      </p>
                      <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">
                        {notification.body ||
                          notification.message ||
                          "You have a new update."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkAsRead(notification.id)}
                      className="text-xs font-semibold text-green-600 hover:text-green-700"
                    >
                      Mark read
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] text-gray-400">
                    <Clock3 className="h-3.5 w-3.5" />
                    <span>{notification.createdAt || "Just now"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full border-t border-[var(--card-border)] px-4 py-3 text-left text-sm font-medium text-[var(--text-secondary)] hover:bg-gray-100 dark:hover:bg-gray-900"
          >
            <div className="flex items-center gap-2">
              <X className="h-4 w-4" />
              Close
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
