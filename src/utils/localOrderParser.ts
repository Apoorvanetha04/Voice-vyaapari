import { INITIAL_MENU_ITEMS } from '../data/menu.ts';
import type { Language, MenuItem } from '../types.ts';

const NUMBER_WORDS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  'ఒక': 1,
  'ఒకటి': 1,
  'రెండు': 2,
  'మూడు': 3,
  'నాలుగు': 4,
  'ఐదు': 5,
  'ఆరు': 6,
  'ఏడు': 7,
  'ఎనిమిది': 8,
  'తొమ్మిది': 9,
  'పది': 10,
  oka: 1,
  okati: 1,
  rendu: 2,
  moodu: 3,
  naalugu: 4,
  nalugu: 4,
  aidu: 5,
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पांच': 5,
  'पाँच': 5,
  'छह': 6,
  'सात': 7,
  'आठ': 8,
  'नौ': 9,
  'दस': 10,
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
};

export interface LocalParseResult {
  items: Array<{ menuId: string; quantity: number }>;
  unrecognizedItems: string[];
  assistantMessage: string;
}

function findQuantityBeforeIndex(text: string, matchIndex: number): number {
  const before = text.slice(Math.max(0, matchIndex - 32), matchIndex).trim();
  if (!before) return 1;

  const tokens = before.split(/[\s,]+/).filter(Boolean);
  for (let i = tokens.length - 1; i >= Math.max(0, tokens.length - 2); i--) {
    const token = tokens[i].toLowerCase().replace(/[.,!?।]/g, '');
    if (/^\d+$/.test(token)) {
      const parsed = Number.parseInt(token, 10);
      if (parsed >= 1 && parsed <= 50) return parsed;
    }
    if (NUMBER_WORDS[token] !== undefined) {
      return NUMBER_WORDS[token];
    }
  }
  return 1;
}

export function parseOrderLocally(
  transcript: string,
  language: Language,
  menu: MenuItem[] = INITIAL_MENU_ITEMS
): LocalParseResult {
  const normalized = transcript.trim().toLowerCase();
  const matchedTotals = new Map<string, number>();

  for (const item of menu) {
    const sortedAliases = [...item.aliases].sort((a, b) => b.length - a.length);
    for (const alias of sortedAliases) {
      const idx = normalized.indexOf(alias.toLowerCase());
      if (idx !== -1) {
        const qty = findQuantityBeforeIndex(normalized, idx);
        matchedTotals.set(item.id, (matchedTotals.get(item.id) ?? 0) + qty);
        break;
      }
    }
  }

  const items = Array.from(matchedTotals.entries()).map(([menuId, quantity]) => ({
    menuId,
    quantity: Math.min(50, Math.max(1, quantity)),
  }));

  if (items.length === 0) {
    const noMatchMessages: Record<Language, string> = {
      en: 'I could not match a menu item from that phrase. Please mention Chicken Biryani, Veg Biryani, Paneer Curry, or Idli.',
      te: 'మీ మాటల్లో మెనూ వంటకం గుర్తించలేకపోయాను. దయచేసి చికెన్ బిర్యానీ, వెజ్ బిర్యానీ, పనీర్ కర్రీ లేదా ఇడ్లీ చెప్పండి.',
      hi: 'मैं आपके वाक्य से मेनू का कोई आइटम नहीं पहचान सका। कृपया चिकन बिरयानी, वेज बिरयानी, पनीर करी या इडली बोलें।',
    };
    return {
      items: [],
      unrecognizedItems: transcript.trim() ? [transcript.trim()] : [],
      assistantMessage: noMatchMessages[language],
    };
  }

  const summaryText = items
    .map((entry) => {
      const menuItem = menu.find((m) => m.id === entry.menuId);
      const label = menuItem ? menuItem.localizedNames[language] : entry.menuId;
      return `${entry.quantity} × ${label}`;
    })
    .join(', ');

  const confirmMessages: Record<Language, string> = {
    en: `I heard: ${summaryText}. Would you like to confirm and add this to your cart?`,
    te: `మీరు చెప్పినది: ${summaryText}. దీనిని నిర్ధారించి కార్ట్‌లో చేర్చమంటారా?`,
    hi: `मैंने समझा: ${summaryText}। क्या आप इसकी पुष्टि करके कार्ट में जोड़ना चाहेंगे?`,
  };

  return {
    items,
    unrecognizedItems: [],
    assistantMessage: confirmMessages[language],
  };
}
