import { SEED_DEMO_ORDERS } from '../data/demoOrders.ts';
import { INITIAL_MENU_ITEMS } from '../data/menu.ts';
import type { Language, MenuItem, Order, OrderNotification } from '../types.ts';

export const ORDERS_STORAGE_KEY = 'voice_vyapari_orders_v1';
export const MENU_AVAILABILITY_KEY = 'voice_vyapari_menu_availability_v1';
export const LANGUAGE_STORAGE_KEY = 'voice_vyapari_lang_v1';
export const NOTIFICATIONS_STORAGE_KEY = 'voice_vyapari_notifications_v1';
export const SOUND_MUTED_STORAGE_KEY = 'voice_vyapari_sound_muted_v1';

export const DEMO_HISTORY_SEEDED_KEY = 'voice_vyapari_demo_history_v2';
export const DEMO_NOTES_SEEDED_KEY = 'voice_vyapari_demo_notes_v3';

export function loadOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_DEMO_ORDERS));
      window.localStorage.setItem(DEMO_HISTORY_SEEDED_KEY, 'true');
      window.localStorage.setItem(DEMO_NOTES_SEEDED_KEY, 'true');
      return SEED_DEMO_ORDERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const historySeeded = window.localStorage.getItem(DEMO_HISTORY_SEEDED_KEY) === 'true';
      const notesSeeded = window.localStorage.getItem(DEMO_NOTES_SEEDED_KEY) === 'true';
      if (!historySeeded || !notesSeeded) {
        const seedById = new Map(SEED_DEMO_ORDERS.map((o) => [o.id, o]));
        const existingIds = new Set(parsed.map((o: Order) => o.id));
        const updatedExisting = parsed.map((o: Order) => {
          const seed = seedById.get(o.id);
          if (seed?.customerNote && !o.customerNote) {
            return { ...o, customerNote: seed.customerNote };
          }
          return o;
        });
        const missingDemo = !historySeeded
          ? SEED_DEMO_ORDERS.filter((o) => !existingIds.has(o.id))
          : [];
        const merged = [...updatedExisting, ...missingDemo].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
        window.localStorage.setItem(DEMO_HISTORY_SEEDED_KEY, 'true');
        window.localStorage.setItem(DEMO_NOTES_SEEDED_KEY, 'true');
        return merged;
      }
      return parsed;
    }
  } catch {
    // Fallback to seed orders if localStorage is unavailable or malformed
  }
  return SEED_DEMO_ORDERS;
}

export function saveOrders(orders: Order[]): void {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDemoOrders(): Order[] {
  saveOrders(SEED_DEMO_ORDERS);
  try {
    window.localStorage.setItem(DEMO_HISTORY_SEEDED_KEY, 'true');
    window.localStorage.setItem(DEMO_NOTES_SEEDED_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
  return SEED_DEMO_ORDERS;
}

export function loadMenuWithAvailability(): MenuItem[] {
  try {
    const raw = window.localStorage.getItem(MENU_AVAILABILITY_KEY);
    if (!raw) {
      return INITIAL_MENU_ITEMS;
    }
    const availabilityMap = JSON.parse(raw) as Record<string, boolean>;
    return INITIAL_MENU_ITEMS.map((item) => ({
      ...item,
      available:
        typeof availabilityMap[item.id] === 'boolean'
          ? availabilityMap[item.id]
          : item.available,
    }));
  } catch {
    return INITIAL_MENU_ITEMS;
  }
}

export function saveMenuAvailability(menu: MenuItem[]): void {
  try {
    const map: Record<string, boolean> = {};
    for (const item of menu) {
      map[item.id] = item.available;
    }
    window.localStorage.setItem(MENU_AVAILABILITY_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'te' || saved === 'hi') {
      return saved;
    }
  } catch {
    // Default to English
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadNotifications(): OrderNotification[] {
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Return empty array on malformed data
  }
  return [];
}

export function saveNotifications(notifications: OrderNotification[]): void {
  try {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSoundMuted(): boolean {
  try {
    return window.localStorage.getItem(SOUND_MUTED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSoundMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(SOUND_MUTED_STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage errors gracefully
  }
}
