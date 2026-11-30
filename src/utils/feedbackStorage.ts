import type { CustomerFeedbackEntry } from '../types.ts';

export const FEEDBACK_STORAGE_KEY = 'voice_vyapari_customer_feedback_v1';

export const SEED_CUSTOMER_FEEDBACK: CustomerFeedbackEntry[] = [
  {
    id: 'FB-201',
    orderId: 'VV-1040',
    customerName: 'Ananya Verma',
    rating: 5,
    comment: 'Loved the soft idli and hot sambar! Super quick packaging for our office team.',
    tags: ['Tasty Food', 'Good Packaging'],
    language: 'en',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'FB-202',
    orderId: 'VV-1041',
    customerName: 'Srinivas Rao',
    rating: 4,
    comment: 'చికెన్ బిర్యానీ రుచి చాలా బాగుంది, కానీ డెలివరీ కొంచెం త్వరగా వస్తే ఇంకా బాగుంటుంది.',
    tags: ['Tasty Food'],
    language: 'te',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'FB-203',
    orderId: 'VV-1038',
    customerName: 'Neha Kapoor',
    rating: 5,
    comment: 'पनीर करी और इडली दोनों ताज़ा और गरम मिले। पैकिंग भी बहुत बढ़िया थी।',
    tags: ['Hot & Fresh', 'Good Packaging'],
    language: 'hi',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function loadCustomerFeedback(): CustomerFeedbackEntry[] {
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        FEEDBACK_STORAGE_KEY,
        JSON.stringify(SEED_CUSTOMER_FEEDBACK)
      );
      return SEED_CUSTOMER_FEEDBACK;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to seed feedback
  }
  return SEED_CUSTOMER_FEEDBACK;
}

export function saveCustomerFeedback(entries: CustomerFeedbackEntry[]): void {
  try {
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota issues
  }
}
