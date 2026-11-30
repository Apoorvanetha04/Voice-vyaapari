import {
  Bell,
  BellOff,
  BellRing,
  Calendar,
  Check,
  CheckCheck,
  ChefHat,
  Clock,
  Download,
  Eye,
  Printer,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CustomerFeedbackEntry,
  Language,
  MenuItem,
  Order,
  OrderNotification,
  OrderStatus,
} from '../types.ts';
import type { BrowserNotificationSupportState } from '../utils/notifications.ts';
import { downloadOrdersCsv } from '../utils/csvExport.ts';
import { OrderReceiptModal } from './OrderReceiptModal.tsx';
import { OwnerAiInsightsPanel } from './OwnerAiInsightsPanel.tsx';
import { OwnerRevenueChart } from './OwnerRevenueChart.tsx';
import { OwnerSalesAnalytics } from './OwnerSalesAnalytics.tsx';
import { OwnerSentimentPanel } from './OwnerSentimentPanel.tsx';

interface OwnerDashboardPageProps {
  language: Language;
  orders: Order[];
  menu: MenuItem[];
  feedbackList: CustomerFeedbackEntry[];
  notifications: OrderNotification[];
  soundMuted: boolean;
  browserPermission: BrowserNotificationSupportState;
  highlightedOrderId: string | null;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onToggleMenuAvailability: (menuId: string) => void;
  onResetDemoOrders: () => void;
  onMarkNotificationRead: (notificationId: string) => void;
  onMarkOrderViewed: (orderId: string) => void;
  onMarkAllNotificationsRead: () => void;
  onToggleSoundMuted: () => void;
  onRequestBrowserPermission: () => void;
}

const STATUS_FILTERS: Array<'All' | OrderStatus> = [
  'All',
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Completed',
  'Rejected',
];

const STATUS_COLOR_CLASSES: Record<OrderStatus, string> = {
  Pending: 'text-amber-800 bg-amber-50 border-amber-200',
  Accepted: 'text-sky-800 bg-sky-50 border-sky-200',
  Preparing: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  Ready: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  Completed: 'text-slate-700 bg-slate-100 border-slate-200',
  Rejected: 'text-rose-800 bg-rose-50 border-rose-200',
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function toLocalDateKey(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return '';
  }
}

function formatDateShort(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function getOrderDateSearchTokens(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const isoDate = toLocalDateKey(iso);
    const shortEn = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const longEn = d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    const inNumeric = d.toLocaleDateString('en-IN');
    return `${isoDate} ${shortEn} ${longEn} ${inNumeric}`.toLowerCase();
  } catch {
    return '';
  }
}

export function OwnerDashboardPage({
  language,
  orders,
  menu,
  feedbackList,
  notifications,
  soundMuted,
  browserPermission,
  highlightedOrderId,
  onUpdateOrderStatus,
  onToggleMenuAvailability,
  onResetDemoOrders,
  onMarkNotificationRead,
  onMarkOrderViewed,
  onMarkAllNotificationsRead,
  onToggleSoundMuted,
  onRequestBrowserPermission,
}: OwnerDashboardPageProps) {
  const t = TRANSLATIONS[language];
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const unviewedOrderIds = useMemo(
    () => new Set(notifications.filter((n) => !n.read).map((n) => n.orderId)),
    [notifications]
  );

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const inKitchenCount = orders.filter(
      (o) => o.status === 'Accepted' || o.status === 'Preparing' || o.status === 'Ready'
    ).length;
    const revenue = orders
      .filter((o) => o.status !== 'Rejected')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return { totalOrders, pendingCount, inKitchenCount, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const orderDateKey = toLocalDateKey(order.createdAt);
      const matchesDatePicker = !dateFilter || orderDateKey === dateFilter;
      const dateTokens = q ? getOrderDateSearchTokens(order.createdAt) : '';
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        dateTokens.includes(q) ||
        order.items.some((item) => item.name.toLowerCase().includes(q));
      return matchesStatus && matchesDatePicker && matchesQuery;
    });
  }, [orders, statusFilter, searchQuery, dateFilter]);

  const hasActiveSearchFilters = Boolean(searchQuery.trim() || dateFilter);

  const handleNotificationRowClick = (notif: OrderNotification) => {
    if (!notif.read) {
      onMarkNotificationRead(notif.id);
    }
    setStatusFilter('All');
    const el = document.getElementById(`order-card-${notif.orderId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 ${
          receiptOrder ? 'print:hidden' : ''
        }`}
      >
        {/* Header & Owner Alert Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {t.ownerPage.title}
            </h1>
            <p className="mt-1 text-sm sm:text-base text-slate-600">
              {t.ownerPage.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationPanelOpen((prev) => !prev)}
              aria-expanded={notificationPanelOpen}
              aria-controls="owner-notification-center"
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unreadCount > 0
                  ? 'bg-amber-600 hover:bg-amber-700 border-amber-600 text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span>{t.notifications.bellLabel}</span>
              <span
                className={`font-mono px-1.5 py-0.5 rounded-md text-xs tabular-nums ${
                  unreadCount > 0
                    ? 'bg-white text-amber-800 font-bold'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {unreadCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSoundMuted}
              aria-pressed={soundMuted}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundMuted
                  ? 'bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              )}
              <span>{soundMuted ? t.notifications.soundMuted : t.notifications.soundOn}</span>
            </button>

            <button
              type="button"
              disabled={browserPermission === 'unsupported' || browserPermission === 'denied'}
              onClick={onRequestBrowserPermission}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                browserPermission === 'granted'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 cursor-default'
                  : browserPermission === 'denied' || browserPermission === 'unsupported'
                    ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 cursor-pointer'
              }`}
            >
              {browserPermission === 'granted' ? (
                <BellRing className="w-4 h-4" aria-hidden="true" />
              ) : browserPermission === 'denied' || browserPermission === 'unsupported' ? (
                <BellOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Bell className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {browserPermission === 'granted'
                  ? t.notifications.alertsEnabled
                  : browserPermission === 'denied'
                    ? t.notifications.alertsBlocked
                    : browserPermission === 'unsupported'
                      ? t.notifications.alertsUnsupported
                      : t.notifications.enableBrowserAlerts}
              </span>
            </button>

            <button
              type="button"
              disabled={orders.length === 0}
              onClick={() => downloadOrdersCsv(orders)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.ownerPage.exportCsvBtn}</span>
            </button>

            <button
              type="button"
              onClick={onResetDemoOrders}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.ownerPage.resetDemoBtn}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Notification Center Panel */}
        {notificationPanelOpen ? (
          <section
            id="owner-notification-center"
            aria-label={t.notifications.panelTitle}
            className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                  {t.notifications.panelTitle}
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  ({unreadCount} unread)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.notifications.markAllRead}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  aria-label={t.notifications.dismissBtn}
                  onClick={() => setNotificationPanelOpen(false)}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 leading-relaxed">
              {t.notifications.browserLimitationNote}
            </p>

            {notifications.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  {t.notifications.emptyTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {t.notifications.emptyDesc}
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5 max-h-80 overflow-y-auto">
                {notifications.map((notif) => (
                  <li
                    key={notif.id}
                    className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      notif.read
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-amber-50/70 border-amber-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleNotificationRowClick(notif)}
                      className="text-left flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {notif.orderId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{notif.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTime(notif.updatedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[11px] font-semibold ${
                            STATUS_COLOR_CLASSES[notif.status]
                          }`}
                        >
                          {t.ownerPage.statuses[notif.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {notif.message}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {!notif.read ? (
                        <button
                          type="button"
                          onClick={() => onMarkNotificationRead(notif.id)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.notifications.markRead}
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-slate-500 px-2">
                          {t.notifications.readLabel}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {/* 4-Column Tabular KPI Strip */}
        <section className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">
              {t.ownerPage.kpiTotalOrders}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {stats.totalOrders}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">
              {t.ownerPage.kpiPending}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-amber-700 tabular-nums">
              {stats.pendingCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">
              {t.ownerPage.kpiInKitchen}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-indigo-700 tabular-nums">
              {stats.inKitchenCount}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">
              {t.ownerPage.kpiRevenue}
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              ₹{stats.revenue}
            </p>
          </div>
        </section>

        {/* Data Visualization (Recharts) & AI Business Analyst */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            <OwnerRevenueChart orders={orders} language={language} />
          </div>
          <div className="lg:col-span-5 flex flex-col">
            <OwnerAiInsightsPanel orders={orders} language={language} />
          </div>
        </div>

        {/* Detailed Sales Performance Analytics Section */}
        <div className="mt-6">
          <OwnerSalesAnalytics orders={orders} language={language} />
        </div>

        {/* AI Customer Sentiment Analysis Section */}
        <div className="mt-6">
          <OwnerSentimentPanel
            orders={orders}
            feedbackList={feedbackList}
            language={language}
          />
        </div>

        {/* Main Split: Orders Queue (left) + Menu Availability (right) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-8 space-y-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {t.ownerPage.ordersTitle}
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {filteredOrders.length} / {orders.length}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label={t.ownerPage.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.ownerPage.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <div className="relative sm:w-44 shrink-0">
                  <Calendar
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    aria-label={t.ownerPage.dateFilterLabel}
                    title={t.ownerPage.dateFilterLabel}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full pl-9 pr-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:border-amber-600 focus:outline-none"
                  />
                </div>

                {hasActiveSearchFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDateFilter('');
                    }}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.ownerPage.clearFiltersBtn}</span>
                  </button>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              {STATUS_FILTERS.map((filterKey) => {
                const active = statusFilter === filterKey;
                const label =
                  filterKey === 'All'
                    ? t.ownerPage.allFilter
                    : t.ownerPage.statuses[filterKey];
                return (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setStatusFilter(filterKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  {t.ownerPage.emptyOrdersTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {t.ownerPage.emptyOrdersDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const isNewUnviewed = unviewedOrderIds.has(order.id);
                  const isFocused = highlightedOrderId === order.id;

                  return (
                    <article
                      id={`order-card-${order.id}`}
                      key={order.id}
                      className={`rounded-2xl p-5 border transition-colors ${
                        isNewUnviewed || isFocused
                          ? 'bg-amber-50/50 border-amber-400'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200/80">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-bold text-sm text-slate-900 tabular-nums">
                              {order.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatDateShort(order.createdAt)} · {formatTime(order.createdAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{LANGUAGE_META[order.language].nativeLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {order.isDemo
                                ? t.ownerPage.demoOrderTag
                                : t.ownerPage.liveOrderTag}
                            </span>
                            {isNewUnviewed ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-amber-800">
                                  {t.notifications.newOrderBadge}
                                </span>
                              </>
                            ) : null}
                          </div>
                          <h3 className="mt-1 text-base font-semibold text-slate-900">
                            {order.customerName}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {order.customerPhone} · {order.customerAddress}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          {isNewUnviewed ? (
                            <button
                              type="button"
                              onClick={() => onMarkOrderViewed(order.id)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t.notifications.markViewedBtn}</span>
                            </button>
                          ) : null}

                          <span
                            className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${
                              STATUS_COLOR_CLASSES[order.status]
                            }`}
                          >
                            {t.ownerPage.statuses[order.status]}
                          </span>
                          <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                            ₹{order.totalAmount}
                          </span>
                        </div>
                      </div>

                      <div className="py-3 space-y-2.5">
                        {order.transcript ? (
                          <p className="text-xs text-slate-600">
                            <span className="font-semibold text-slate-700">
                              {t.ownerPage.transcriptPrefix}:{' '}
                            </span>
                            “{order.transcript}”
                          </p>
                        ) : null}

                        {order.customerNote ? (
                          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                            <span className="font-semibold text-slate-800">
                              {t.ownerPage.customerNotePrefix}:{' '}
                            </span>
                            “{order.customerNote}”
                          </p>
                        ) : null}

                        <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                          {order.items.map((item) => (
                            <li
                              key={`${order.id}-${item.menuId}`}
                              className="px-3.5 py-2 flex items-center justify-between text-xs sm:text-sm"
                            >
                              <span className="font-medium text-slate-900">
                                {item.quantity} × {item.name}
                              </span>
                              <span className="font-mono text-slate-700 tabular-nums">
                                ₹{item.unitPrice} × {item.quantity} = ₹{item.lineTotal}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'Accepted')}
                          disabled={order.status === 'Accepted'}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            order.status === 'Accepted'
                              ? 'bg-sky-700 text-white'
                              : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.ownerPage.actions.Accept}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'Rejected')}
                          disabled={order.status === 'Rejected'}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            order.status === 'Rejected'
                              ? 'bg-rose-700 text-white'
                              : 'bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.ownerPage.actions.Reject}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'Preparing')}
                          disabled={order.status === 'Preparing'}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            order.status === 'Preparing'
                              ? 'bg-indigo-700 text-white'
                              : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200'
                          }`}
                        >
                          <ChefHat className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.ownerPage.actions.Preparing}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'Ready')}
                          disabled={order.status === 'Ready'}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            order.status === 'Ready'
                              ? 'bg-emerald-700 text-white'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.ownerPage.actions.Ready}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, 'Completed')}
                          disabled={order.status === 'Completed'}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            order.status === 'Completed'
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300'
                          }`}
                        >
                          <span>{t.ownerPage.actions.Completed}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setReceiptOrder(order)}
                          className="sm:ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.receipt.openBtn}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="lg:col-span-4 space-y-6">
            {/* Menu Availability Manager */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t.ownerPage.menuManagerTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-600 mb-4">
                {t.ownerPage.menuManagerSubtitle}
              </p>

              <ul className="divide-y divide-slate-200">
                {menu.map((item) => (
                  <li
                    key={item.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {item.localizedNames[language]}
                      </p>
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        ₹{item.price} ·{' '}
                        <span
                          className={
                            item.available
                              ? 'text-emerald-700 font-semibold'
                              : 'text-rose-700 font-semibold'
                          }
                        >
                          {item.available
                            ? t.orderPage.availableLabel
                            : t.orderPage.unavailableLabel}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleMenuAvailability(item.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        item.available
                          ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {item.available
                        ? t.ownerPage.markUnavailable
                        : t.ownerPage.markAvailable}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <OrderReceiptModal
        order={receiptOrder}
        language={language}
        onClose={() => setReceiptOrder(null)}
      />
    </>
  );
}
