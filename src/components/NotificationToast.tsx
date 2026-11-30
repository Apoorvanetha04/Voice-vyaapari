import { Bell, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, OrderNotification } from '../types.ts';

interface NotificationToastProps {
  notification: OrderNotification | null;
  language: Language;
  onViewInDashboard: (orderId: string) => void;
  onDismiss: () => void;
}

export function NotificationToast({
  notification,
  language,
  onViewInDashboard,
  onDismiss,
}: NotificationToastProps) {
  if (!notification) return null;
  const t = TRANSLATIONS[language];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-40 bg-slate-900 text-white rounded-2xl border border-slate-700 p-4 shadow-lg print:hidden"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-mono text-amber-300 tabular-nums">
            {notification.orderId} · {notification.customerName}
          </p>
          <p className="mt-1 text-sm font-semibold leading-snug text-white">
            {notification.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onViewInDashboard(notification.orderId)}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {t.notifications.viewDashboardBtn}
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {t.notifications.dismissBtn}
            </button>
          </div>
        </div>

        <button
          type="button"
          aria-label={t.notifications.dismissBtn}
          onClick={onDismiss}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
