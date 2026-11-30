export type Language = 'en' | 'te' | 'hi';

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Rejected';

export type PageView = 'home' | 'order' | 'owner';

export interface MenuItem {
  id: string;
  name: string;
  localizedNames: Record<Language, string>;
  description: string;
  localizedDescriptions: Record<Language, string>;
  price: number;
  category: string;
  prepTimeMins: number;
  available: boolean;
  aliases: string[];
}

export interface CartItem {
  menuId: string;
  quantity: number;
}

export interface OrderItem {
  menuId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type ParseEngineMode = 'gemini' | 'simulated_local_fallback' | 'manual';

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  language: Language;
  transcript: string;
  customerNote?: string;
  aiMode: ParseEngineMode;
  isDemo?: boolean;
}

export interface ParsedOrderResponse {
  connected: boolean;
  source: 'gemini' | 'unavailable' | 'error';
  items: Array<{ menuId: string; quantity: number }>;
  unrecognizedItems: string[];
  assistantMessage: string;
  error?: string;
}

export interface OrderNotification {
  id: string;
  orderId: string;
  customerName: string;
  itemsSummary: string;
  totalAmount: number;
  status: OrderStatus;
  message: string;
  createdAt: string;
  updatedAt: string;
  read: boolean;
}

export interface OwnerAiRecommendation {
  title: string;
  detail: string;
  tag: string;
}

export interface OwnerAiInsights {
  headline: string;
  revenueInsight: string;
  demandForecast: string;
  busiestHourSummary: string;
  topDishSummary: string;
  growthRateSummary: string;
  recommendations: OwnerAiRecommendation[];
}

export interface OwnerInsightsResponse {
  connected: boolean;
  source: 'gemini' | 'unavailable' | 'error';
  insights: OwnerAiInsights | null;
  generatedAt?: string;
  error?: string;
}

export type SentimentLabel = 'positive' | 'neutral' | 'negative';

export interface OrderSentimentItem {
  orderId: string;
  customerName: string;
  excerpt: string;
  sentiment: SentimentLabel;
  reason: string;
}

export interface SentimentTheme {
  theme: string;
  sentiment: SentimentLabel;
  mentions: number;
}

export interface CustomerSentimentAnalysis {
  satisfactionScore: number;
  overallMood: 'Positive' | 'Mixed' | 'Needs Attention';
  summary: string;
  counts: {
    positive: number;
    neutral: number;
    negative: number;
  };
  themes: SentimentTheme[];
  items: OrderSentimentItem[];
}

export interface CustomerSentimentResponse {
  connected: boolean;
  source: 'gemini' | 'unavailable' | 'error';
  analysis: CustomerSentimentAnalysis | null;
  scannedCount?: number;
  error?: string;
}

export interface CustomerFeedbackEntry {
  id: string;
  orderId?: string;
  customerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  tags: string[];
  language: Language;
  createdAt: string;
}

