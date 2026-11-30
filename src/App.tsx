import { useEffect, useRef, useState } from 'react';
import { CustomerOrderPage } from './components/CustomerOrderPage.tsx';
import { HomePage } from './components/HomePage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { NotificationToast } from './components/NotificationToast.tsx';
import { OwnerDashboardPage } from './components/OwnerDashboardPage.tsx';
import type {
  CartItem,
  CustomerFeedbackEntry,
  Language,
  MenuItem,
  Order,
  OrderNotification,
  OrderStatus,
  PageView,
} from './types.ts';
import {
  FEEDBACK_STORAGE_KEY,
  loadCustomerFeedback,
  saveCustomerFeedback,
} from './utils/feedbackStorage.ts';
import {
  buildItemsSummary,
  formatNotificationMessage,
  getBrowserNotificationState,
  playNotificationChime,
  requestBrowserNotificationPermission,
  showBrowserOrderNotification,
  type BrowserNotificationSupportState,
} from './utils/notifications.ts';
import {
  LANGUAGE_STORAGE_KEY,
  MENU_AVAILABILITY_KEY,
  NOTIFICATIONS_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
  loadLanguage,
  loadMenuWithAvailability,
  loadNotifications,
  loadOrders,
  loadSoundMuted,
  resetDemoOrders,
  saveLanguage,
  saveMenuAvailability,
  saveNotifications,
  saveOrders,
  saveSoundMuted,
} from './utils/storage.ts';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [language, setLanguage] = useState<Language>(() => loadLanguage());

  // Voice Vyapari Cloud Kitchen State
  const [menu, setMenu] = useState<MenuItem[]>(() => loadMenuWithAvailability());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [notifications, setNotifications] = useState<OrderNotification[]>(() =>
    loadNotifications()
  );
  const [soundMuted, setSoundMuted] = useState<boolean>(() => loadSoundMuted());
  const [browserPermission, setBrowserPermission] =
    useState<BrowserNotificationSupportState>(() => getBrowserNotificationState());
  const [activeToast, setActiveToast] = useState<OrderNotification | null>(null);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [feedbackList, setFeedbackList] = useState<CustomerFeedbackEntry[]>(() =>
    loadCustomerFeedback()
  );

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const triggerToast = (notif: OrderNotification) => {
    setActiveToast(notif);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
    }, 8000);
  };

  useEffect(() => {
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === ORDERS_STORAGE_KEY) {
        setOrders(loadOrders());
      } else if (event.key === MENU_AVAILABILITY_KEY) {
        setMenu(loadMenuWithAvailability());
      } else if (event.key === LANGUAGE_STORAGE_KEY) {
        setLanguage(loadLanguage());
      } else if (event.key === FEEDBACK_STORAGE_KEY) {
        setFeedbackList(loadCustomerFeedback());
      } else if (event.key === NOTIFICATIONS_STORAGE_KEY) {
        const updated = loadNotifications();
        setNotifications(updated);
        const latestUnread = updated.find((n) => !n.read && n.status === 'Pending');
        if (latestUnread) {
          triggerToast(latestUnread);
          if (!loadSoundMuted()) {
            playNotificationChime();
          }
          showBrowserOrderNotification(
            'Voice Vyapari — New Order',
            latestUnread.message,
            latestUnread.orderId
          );
        }
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Voice Vyapari Handlers
  const handleAddToCart = (menuId: string, qty = 1) => {
    const menuItem = menu.find((m) => m.id === menuId);
    if (!menuItem || !menuItem.available) return;

    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === menuId);
      if (existing) {
        return prev.map((c) =>
          c.menuId === menuId
            ? { ...c, quantity: Math.min(50, c.quantity + qty) }
            : c
        );
      }
      return [...prev, { menuId, quantity: Math.min(50, qty) }];
    });
  };

  const handleUpdateCartQuantity = (menuId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.menuId !== menuId));
      return;
    }
    setCart((prev) =>
      prev.map((c) =>
        c.menuId === menuId ? { ...c, quantity: Math.min(50, qty) } : c
      )
    );
  };

  const handleClearCart = () => setCart([]);

  const handlePlaceOrder = (newOrder: Order) => {
    setOrders((prev) => {
      const next = [newOrder, ...prev];
      saveOrders(next);
      return next;
    });

    const itemsSummary = buildItemsSummary(newOrder);
    const nowIso = new Date().toISOString();
    const newNotification: OrderNotification = {
      id: `notif-${newOrder.id}-${Date.now()}`,
      orderId: newOrder.id,
      customerName: newOrder.customerName,
      itemsSummary,
      totalAmount: newOrder.totalAmount,
      status: 'Pending',
      message: formatNotificationMessage(
        itemsSummary,
        newOrder.totalAmount,
        'Pending',
        newOrder.id,
        language
      ),
      createdAt: nowIso,
      updatedAt: nowIso,
      read: false,
    };

    setNotifications((prev) => {
      const next = [newNotification, ...prev];
      saveNotifications(next);
      return next;
    });

    triggerToast(newNotification);
    if (!soundMuted) {
      playNotificationChime();
    }
    showBrowserOrderNotification(
      'Voice Vyapari — New Order',
      newNotification.message,
      newOrder.id
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    let targetOrder: Order | undefined;

    setOrders((prev) => {
      const next = prev.map((order) => {
        if (order.id === orderId) {
          targetOrder = { ...order, status };
          return targetOrder;
        }
        return order;
      });
      saveOrders(next);
      return next;
    });

    const nowIso = new Date().toISOString();
    setNotifications((prev) => {
      const existingIndex = prev.findIndex((n) => n.orderId === orderId);
      let next: OrderNotification[];

      if (existingIndex !== -1) {
        next = prev.map((n, idx) =>
          idx === existingIndex
            ? {
                ...n,
                status,
                message: formatNotificationMessage(
                  n.itemsSummary,
                  n.totalAmount,
                  status,
                  orderId,
                  language
                ),
                updatedAt: nowIso,
                read: true,
              }
            : n
        );
      } else if (targetOrder) {
        const itemsSummary = buildItemsSummary(targetOrder);
        const createdNotif: OrderNotification = {
          id: `notif-${orderId}-${Date.now()}`,
          orderId,
          customerName: targetOrder.customerName,
          itemsSummary,
          totalAmount: targetOrder.totalAmount,
          status,
          message: formatNotificationMessage(
            itemsSummary,
            targetOrder.totalAmount,
            status,
            orderId,
            language
          ),
          createdAt: targetOrder.createdAt,
          updatedAt: nowIso,
          read: true,
        };
        next = [createdNotif, ...prev];
      } else {
        next = prev;
      }

      saveNotifications(next);
      return next;
    });

    if (highlightedOrderId === orderId) {
      setHighlightedOrderId(null);
    }
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      );
      saveNotifications(next);
      return next;
    });
  };

  const handleMarkOrderViewed = (orderId: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.orderId === orderId ? { ...n, read: true } : n
      );
      saveNotifications(next);
      return next;
    });
    if (highlightedOrderId === orderId) {
      setHighlightedOrderId(null);
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      saveNotifications(next);
      return next;
    });
    setHighlightedOrderId(null);
  };

  const handleToggleSoundMuted = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveSoundMuted(next);
      if (!next) {
        playNotificationChime();
      }
      return next;
    });
  };

  const handleRequestBrowserPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    setBrowserPermission(result);
  };

  const handleToggleMenuAvailability = (menuId: string) => {
    setMenu((prev) => {
      const next = prev.map((item) =>
        item.id === menuId ? { ...item, available: !item.available } : item
      );
      saveMenuAvailability(next);

      const toggled = next.find((item) => item.id === menuId);
      if (toggled && !toggled.available) {
        setCart((curr) => curr.filter((c) => c.menuId !== menuId));
      }
      return next;
    });
  };

  const handleResetDemoOrders = () => {
    setOrders(resetDemoOrders());
  };

  const handleQuickAddAndOrder = (menuId: string) => {
    handleAddToCart(menuId, 1);
    setCurrentPage('order');
  };

  const handleViewToastInDashboard = (orderId: string) => {
    setHighlightedOrderId(orderId);
    setCurrentPage('owner');
    setActiveToast(null);
  };

  const handleSubmitCustomerFeedback = (entry: CustomerFeedbackEntry) => {
    setFeedbackList((prev) => {
      const next = [entry, ...prev].slice(0, 50);
      saveCustomerFeedback(next);
      return next;
    });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        language={language}
        onChangeLanguage={setLanguage}
        cartCount={totalCartCount}
        unreadNotifications={unreadNotifications}
      />

      <main className="flex-1">
        {currentPage === 'home' ? (
          <HomePage
            language={language}
            menu={menu}
            onNavigate={setCurrentPage}
            onQuickAddAndOrder={handleQuickAddAndOrder}
          />
        ) : currentPage === 'order' ? (
          <CustomerOrderPage
            language={language}
            onChangeLanguage={setLanguage}
            menu={menu}
            cart={cart}
            feedbackList={feedbackList}
            onSubmitFeedback={handleSubmitCustomerFeedback}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onClearCart={handleClearCart}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={setCurrentPage}
          />
        ) : (
          <OwnerDashboardPage
            language={language}
            orders={orders}
            menu={menu}
            feedbackList={feedbackList}
            notifications={notifications}
            soundMuted={soundMuted}
            browserPermission={browserPermission}
            highlightedOrderId={highlightedOrderId}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onToggleMenuAvailability={handleToggleMenuAvailability}
            onResetDemoOrders={handleResetDemoOrders}
            onMarkNotificationRead={handleMarkNotificationRead}
            onMarkOrderViewed={handleMarkOrderViewed}
            onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            onToggleSoundMuted={handleToggleSoundMuted}
            onRequestBrowserPermission={handleRequestBrowserPermission}
          />
        )}
      </main>

      <NotificationToast
        notification={activeToast}
        language={language}
        onViewInDashboard={handleViewToastInDashboard}
        onDismiss={() => setActiveToast(null)}
      />
    </div>
  );
}
