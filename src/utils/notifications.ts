import type { Language, Order, OrderStatus } from '../types.ts';

export type BrowserNotificationSupportState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export function buildItemsSummary(order: Order): string {
  return order.items.map((item) => `${item.name} x ${item.quantity}`).join(', ');
}

export function formatNotificationMessage(
  itemsSummary: string,
  totalAmount: number,
  status: OrderStatus,
  orderId: string,
  language: Language = 'en'
): string {
  if (status === 'Pending') {
    if (language === 'te') {
      return `కొత్త ఆర్డర్ వచ్చింది! ${itemsSummary} – ₹${totalAmount}`;
    }
    if (language === 'hi') {
      return `नया ऑर्डर मिला! ${itemsSummary} – ₹${totalAmount}`;
    }
    return `New Order Received! ${itemsSummary} – ₹${totalAmount}`;
  }

  const statusLabels: Record<Language, Record<Exclude<OrderStatus, 'Pending'>, string>> = {
    en: {
      Accepted: 'Order Accepted',
      Rejected: 'Order Rejected',
      Preparing: 'Order Preparing',
      Ready: 'Order Ready',
      Completed: 'Order Completed',
    },
    te: {
      Accepted: 'ఆర్డర్ ఆమోదించబడింది',
      Rejected: 'ఆర్డర్ తిరస్కరించబడింది',
      Preparing: 'ఆర్డర్ తయారవుతోంది',
      Ready: 'ఆర్డర్ సిద్ధంగా ఉంది',
      Completed: 'ఆర్డర్ పూర్తయింది',
    },
    hi: {
      Accepted: 'ऑर्डर स्वीकृत हुआ',
      Rejected: 'ऑर्डर अस्वीकृत हुआ',
      Preparing: 'ऑर्डर बन रहा है',
      Ready: 'ऑर्डर तैयार है',
      Completed: 'ऑर्डर पूर्ण हुआ',
    },
  };

  return `${statusLabels[language][status]} (${orderId})! ${itemsSummary} – ₹${totalAmount}`;
}

let sharedAudioCtx: AudioContext | null = null;

export function playNotificationChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(1046.5, 0, 0.22);
    playTone(1318.5, 0.14, 0.32);
  } catch {
    // Audio playback blocked or unavailable in current context
  }
}

export function getBrowserNotificationState(): BrowserNotificationSupportState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationSupportState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch {
    return Notification.permission ?? 'denied';
  }
}

export function showBrowserOrderNotification(
  title: string,
  body: string,
  tag: string
): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    new Notification(title, {
      body,
      tag,
    });
  } catch {
    // Ignore errors in restricted iframe environments
  }
}
