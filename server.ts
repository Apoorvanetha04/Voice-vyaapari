import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_MENU_ITEMS, MENU_MAP } from './src/data/menu.ts';
import type { Language } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const VALID_LANGUAGES = new Set<Language>(['en', 'te', 'hi']);

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      app: 'Voice Vyapari',
      geminiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/parse-order', async (req, res) => {
    const rawTranscript = typeof req.body?.transcript === 'string' ? req.body.transcript.trim() : '';
    const rawLanguage = typeof req.body?.language === 'string' ? req.body.language : 'en';
    const language: Language = VALID_LANGUAGES.has(rawLanguage as Language)
      ? (rawLanguage as Language)
      : 'en';

    if (!rawTranscript) {
      res.status(400).json({
        connected: Boolean(getConfiguredApiKey()),
        source: 'error',
        items: [],
        unrecognizedItems: [],
        assistantMessage: '',
        error: 'Please speak or enter an order phrase first.',
      });
      return;
    }

    if (rawTranscript.length > 500) {
      res.status(400).json({
        connected: Boolean(getConfiguredApiKey()),
        source: 'error',
        items: [],
        unrecognizedItems: [],
        assistantMessage: '',
        error: 'Order text is too long (maximum 500 characters).',
      });
      return;
    }

    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(200).json({
        connected: false,
        source: 'unavailable',
        items: [],
        unrecognizedItems: [],
        assistantMessage: '',
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogSummary = INITIAL_MENU_ITEMS.map((item) => ({
        menuId: item.id,
        name: item.name,
        telugu: item.localizedNames.te,
        hindi: item.localizedNames.hi,
      }));

      const languageNames: Record<Language, string> = {
        en: 'English',
        te: 'Telugu (using Telugu script)',
        hi: 'Hindi (using Devanagari script)',
      };

      const systemInstruction = [
        'You are Voice Vyapari, a multilingual cloud kitchen order parser for Indian small businesses.',
        'Extract ONLY the menu items and integer quantities requested by the customer.',
        `Valid menu catalog: ${JSON.stringify(catalogSummary)}`,
        'Rules:',
        '1. Map spoken or typed names in English, Telugu, Hindi, or Hinglish/Tenglish to the exact valid menuId.',
        '2. Default quantity to 1 if an item is mentioned without a number.',
        '3. NEVER invent, guess, or mention any prices or currency amounts in assistantMessage. The app calculates prices from its own menu database.',
        `4. Write assistantMessage in ${languageNames[language]} as a polite 1-sentence confirmation question asking the customer to confirm the identified items before adding to cart.`,
        '5. Put any food items requested that do NOT exist in the valid menu catalog into unrecognizedItems.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Customer order (${language}): "${rawTranscript}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    menuId: {
                      type: Type.STRING,
                      description: 'Exact menuId from the valid menu catalog.',
                    },
                    quantity: {
                      type: Type.INTEGER,
                      description: 'Positive integer quantity between 1 and 50.',
                    },
                  },
                  required: ['menuId', 'quantity'],
                },
              },
              unrecognizedItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Requested items that are not in the valid menu catalog.',
              },
              assistantMessage: {
                type: Type.STRING,
                description: 'Short confirmation question in the customer language without mentioning prices.',
              },
            },
            required: ['items', 'unrecognizedItems', 'assistantMessage'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        items?: Array<{ menuId?: unknown; quantity?: unknown }>;
        unrecognizedItems?: unknown[];
        assistantMessage?: unknown;
      };

      const merged = new Map<string, number>();
      for (const entry of Array.isArray(parsed.items) ? parsed.items : []) {
        if (typeof entry.menuId === 'string' && MENU_MAP[entry.menuId]) {
          const qtyNum = Number(entry.quantity);
          const safeQty = Number.isFinite(qtyNum) ? Math.min(50, Math.max(1, Math.round(qtyNum))) : 1;
          merged.set(entry.menuId, Math.min(50, (merged.get(entry.menuId) ?? 0) + safeQty));
        }
      }

      const validatedItems = Array.from(merged.entries()).map(([menuId, quantity]) => ({
        menuId,
        quantity,
      }));

      const unrecognizedItems = Array.isArray(parsed.unrecognizedItems)
        ? parsed.unrecognizedItems.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        : [];

      const assistantMessage =
        typeof parsed.assistantMessage === 'string' && parsed.assistantMessage.trim().length > 0
          ? parsed.assistantMessage.trim()
          : '';

      res.json({
        connected: true,
        source: 'gemini',
        items: validatedItems,
        unrecognizedItems,
        assistantMessage,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      res.status(502).json({
        connected: false,
        source: 'error',
        items: [],
        unrecognizedItems: [],
        assistantMessage: '',
        error: message,
      });
    }
  });

  app.post('/api/owner-insights', async (req, res) => {
    const rawLanguage = typeof req.body?.language === 'string' ? req.body.language : 'en';
    const language: Language = VALID_LANGUAGES.has(rawLanguage as Language)
      ? (rawLanguage as Language)
      : 'en';

    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(200).json({
        connected: false,
        source: 'unavailable',
        insights: null,
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const rawOrders = Array.isArray(req.body?.orders) ? req.body.orders.slice(0, 150) : [];
    const clientTrendSummary =
      req.body?.trendMetrics && typeof req.body.trendMetrics === 'object'
        ? req.body.trendMetrics
        : null;

    // Compute exact daily totals, hourly peak, and dish metrics server-side so Gemini never invents figures
    const dailyTotals = new Map<string, { revenue: number; orders: number }>();
    const hourlyTotals = new Map<number, { revenue: number; orders: number }>();
    const dishTotals = new Map<string, { quantity: number; revenue: number }>();
    const statusCounts: Record<string, number> = {};
    const langCounts: Record<string, number> = { en: 0, te: 0, hi: 0 };
    let totalConfirmedRevenue = 0;

    for (const order of rawOrders) {
      if (!order || typeof order !== 'object') continue;
      const status = typeof order.status === 'string' ? order.status : 'Pending';
      statusCounts[status] = (statusCounts[status] ?? 0) + 1;

      const orderLang = typeof order.language === 'string' ? order.language : 'en';
      if (orderLang === 'en' || orderLang === 'te' || orderLang === 'hi') {
        langCounts[orderLang] += 1;
      }

      if (status === 'Rejected') continue;

      const amount = Number(order.totalAmount);
      const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
      totalConfirmedRevenue += safeAmount;

      const createdAt = typeof order.createdAt === 'string' ? order.createdAt : '';
      const parsedDate = new Date(createdAt);
      const dateKey = Number.isNaN(parsedDate.getTime())
        ? 'unknown'
        : parsedDate.toISOString().slice(0, 10);

      if (!Number.isNaN(parsedDate.getTime())) {
        const hour = parsedDate.getHours();
        const hBucket = hourlyTotals.get(hour) ?? { revenue: 0, orders: 0 };
        hBucket.revenue += safeAmount;
        hBucket.orders += 1;
        hourlyTotals.set(hour, hBucket);
      }

      const dayBucket = dailyTotals.get(dateKey) ?? { revenue: 0, orders: 0 };
      dayBucket.revenue += safeAmount;
      dayBucket.orders += 1;
      dailyTotals.set(dateKey, dayBucket);

      const items = Array.isArray(order.items) ? order.items : [];
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const name = typeof item.name === 'string' ? item.name.slice(0, 60) : '';
        if (!name) continue;
        const qty = Math.max(0, Math.round(Number(item.quantity) || 0));
        const lineTotal = Math.max(0, Number(item.lineTotal) || 0);
        const dishBucket = dishTotals.get(name) ?? { quantity: 0, revenue: 0 };
        dishBucket.quantity += qty;
        dishBucket.revenue += lineTotal;
        dishTotals.set(name, dishBucket);
      }
    }

    const sortedDishes = Array.from(dishTotals.entries())
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .map(([dish, stats]) => ({
        dish,
        quantity: stats.quantity,
        revenueINR: stats.revenue,
      }));

    const analyticsSnapshot = {
      totalOrdersAnalyzed: rawOrders.length,
      totalConfirmedRevenueINR: totalConfirmedRevenue,
      busiestHourLocal: clientTrendSummary?.busiestHour ?? null,
      revenueGrowthRate: clientTrendSummary?.revenueGrowth ?? null,
      topSellingDish: sortedDishes[0] ?? null,
      dailyRevenueBreakdown: Array.from(dailyTotals.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, stats]) => ({ date, revenueINR: stats.revenue, orders: stats.orders })),
      dishBreakdown: sortedDishes,
      statusCounts,
      orderLanguages: langCounts,
    };

    const languageNames: Record<Language, string> = {
      en: 'English',
      te: 'Telugu (using Telugu script)',
      hi: 'Hindi (using Devanagari script)',
    };

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are the Business Insights AI for Voice Vyapari, an Indian multilingual cloud kitchen platform.',
        `Respond strictly in ${languageNames[language]}.`,
        'Rules:',
        '1. Use ONLY the verified numbers present in the JSON analytics snapshot. NEVER invent, estimate, or extrapolate revenue numbers not in the snapshot.',
        '2. Mention Indian Rupees using the ₹ symbol.',
        '3. Write ultra-crisp, simple automated card summaries (max 12 words each) for busiestHourSummary, topDishSummary, and growthRateSummary.',
        '4. Keep headline to 1 concise sentence, revenueInsight to 1-2 crisp sentences, and demandForecast to 1 practical sentence.',
        '5. Provide exactly 3 actionable recommendations covering (a) pending/kitchen queue operations, (b) menu/combo optimization based on top dishes, and (c) multilingual customer reach and fulfillment speed.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Process these Voice Vyapari order trends and return automated Business Insights:\n${JSON.stringify(analyticsSnapshot)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              busiestHourSummary: {
                type: Type.STRING,
                description: 'Ultra-concise 1-line summary of the busiest hour from busiestHourLocal.',
              },
              topDishSummary: {
                type: Type.STRING,
                description: 'Ultra-concise 1-line summary of the top selling dish and revenue.',
              },
              growthRateSummary: {
                type: Type.STRING,
                description: 'Ultra-concise 1-line summary of the revenue growth rate trend.',
              },
              headline: {
                type: Type.STRING,
                description: 'One-sentence executive summary grounded in verified revenue totals.',
              },
              revenueInsight: {
                type: Type.STRING,
                description: '1-2 sentences highlighting best day, average/total revenue, and top dish.',
              },
              demandForecast: {
                type: Type.STRING,
                description: '1 sentence kitchen prep forecast based on dish demand.',
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tag: {
                      type: Type.STRING,
                      description: 'Short 1-2 word category label.',
                    },
                    title: {
                      type: Type.STRING,
                      description: 'Short action title.',
                    },
                    detail: {
                      type: Type.STRING,
                      description: 'Specific 1-sentence recommendation.',
                    },
                  },
                  required: ['tag', 'title', 'detail'],
                },
              },
            },
            required: [
              'busiestHourSummary',
              'topDishSummary',
              'growthRateSummary',
              'headline',
              'revenueInsight',
              'demandForecast',
              'recommendations',
            ],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        busiestHourSummary?: unknown;
        topDishSummary?: unknown;
        growthRateSummary?: unknown;
        headline?: unknown;
        revenueInsight?: unknown;
        demandForecast?: unknown;
        recommendations?: Array<{ tag?: unknown; title?: unknown; detail?: unknown }>;
      };

      const recommendations = (Array.isArray(parsed.recommendations) ? parsed.recommendations : [])
        .slice(0, 3)
        .filter(
          (rec) =>
            rec &&
            typeof rec.title === 'string' &&
            typeof rec.detail === 'string' &&
            rec.title.trim() &&
            rec.detail.trim()
        )
        .map((rec) => ({
          tag: typeof rec.tag === 'string' && rec.tag.trim() ? rec.tag.trim() : 'Insight',
          title: (rec.title as string).trim(),
          detail: (rec.detail as string).trim(),
        }));

      res.json({
        connected: true,
        source: 'gemini',
        generatedAt: new Date().toISOString(),
        insights: {
          busiestHourSummary:
            typeof parsed.busiestHourSummary === 'string' && parsed.busiestHourSummary.trim()
              ? parsed.busiestHourSummary.trim()
              : '',
          topDishSummary:
            typeof parsed.topDishSummary === 'string' && parsed.topDishSummary.trim()
              ? parsed.topDishSummary.trim()
              : '',
          growthRateSummary:
            typeof parsed.growthRateSummary === 'string' && parsed.growthRateSummary.trim()
              ? parsed.growthRateSummary.trim()
              : '',
          headline:
            typeof parsed.headline === 'string' && parsed.headline.trim()
              ? parsed.headline.trim()
              : '',
          revenueInsight:
            typeof parsed.revenueInsight === 'string' && parsed.revenueInsight.trim()
              ? parsed.revenueInsight.trim()
              : '',
          demandForecast:
            typeof parsed.demandForecast === 'string' && parsed.demandForecast.trim()
              ? parsed.demandForecast.trim()
              : '',
          recommendations,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      res.status(502).json({
        connected: false,
        source: 'error',
        insights: null,
        error: message,
      });
    }
  });

  app.post('/api/customer-sentiment', async (req, res) => {
    const rawLanguage = typeof req.body?.language === 'string' ? req.body.language : 'en';
    const language: Language = VALID_LANGUAGES.has(rawLanguage as Language)
      ? (rawLanguage as Language)
      : 'en';

    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(200).json({
        connected: false,
        source: 'unavailable',
        analysis: null,
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    const rawOrders = Array.isArray(req.body?.orders) ? req.body.orders.slice(0, 30) : [];
    const rawFeedback = Array.isArray(req.body?.feedbackList)
      ? req.body.feedbackList.slice(0, 20)
      : [];

    const feedbackSamples = rawFeedback
      .map(
        (fb: {
          id?: unknown;
          orderId?: unknown;
          customerName?: unknown;
          rating?: unknown;
          comment?: unknown;
        }) => {
          if (!fb || typeof fb !== 'object') return null;
          const comment =
            typeof fb.comment === 'string' ? fb.comment.trim().slice(0, 220) : '';
          if (!comment) return null;
          const rating = Number(fb.rating);
          const idTag =
            typeof fb.orderId === 'string' && fb.orderId.trim()
              ? `${fb.orderId.trim().slice(0, 20)} (${Number.isFinite(rating) ? rating : 5}★)`
              : `${typeof fb.id === 'string' ? fb.id.slice(0, 20) : 'FB'} (${Number.isFinite(rating) ? rating : 5}★)`;
          const customerName =
            typeof fb.customerName === 'string'
              ? fb.customerName.slice(0, 60)
              : 'Guest Customer';
          return {
            orderId: idTag,
            customerName,
            text: `Rating ${Number.isFinite(rating) ? rating : 5}/5: ${comment}`,
          };
        }
      )
      .filter(Boolean) as Array<{ orderId: string; customerName: string; text: string }>;

    const orderSamples = rawOrders
      .map((order: { id?: unknown; customerName?: unknown; customerNote?: unknown; transcript?: unknown }) => {
        if (!order || typeof order !== 'object') return null;
        const id = typeof order.id === 'string' ? order.id.slice(0, 32) : '';
        const customerName =
          typeof order.customerName === 'string' ? order.customerName.slice(0, 60) : 'Customer';
        const customerNote =
          typeof order.customerNote === 'string' ? order.customerNote.trim().slice(0, 220) : '';
        const transcript =
          typeof order.transcript === 'string' ? order.transcript.trim().slice(0, 220) : '';
        const text = customerNote || transcript;
        if (!id || !text) return null;
        return { orderId: id, customerName, text };
      })
      .filter(Boolean) as Array<{ orderId: string; customerName: string; text: string }>;

    const noteSamples = [...feedbackSamples, ...orderSamples].slice(0, 25);

    if (noteSamples.length === 0) {
      res.json({
        connected: true,
        source: 'gemini',
        scannedCount: 0,
        analysis: {
          satisfactionScore: 0,
          overallMood: 'Mixed',
          summary: 'No order notes or customer feedback available to scan yet.',
          counts: { positive: 0, neutral: 0, negative: 0 },
          themes: [],
          items: [],
        },
      });
      return;
    }

    const languageNames: Record<Language, string> = {
      en: 'English',
      te: 'Telugu (using Telugu script)',
      hi: 'Hindi (using Devanagari script)',
    };

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are the Customer Sentiment Analyst for Voice Vyapari Cloud Kitchen.',
        'Scan the provided recent multilingual customer order notes/feedback (in English, Telugu, and Hindi) and classify sentiment accurately.',
        `Write summary, themes, and item reasons in ${languageNames[language]}. Keep excerpt faithful to the customer input.`,
        'Rules:',
        '1. Classify each order note strictly as "positive", "neutral", or "negative".',
        '2. Praise about taste, softness, speed, or freshness = "positive". Purely neutral spice/packing instructions = "neutral". Complaints or issues (e.g., lukewarm, leaked box, delayed delivery) = "negative". Mixed praise + minor complaint = "neutral" or "negative" depending on severity.',
        '3. Compute satisfactionScore (0 to 100) consistent with the positive/neutral/negative ratio.',
        '4. Extract up to 3 concise key themes with mention counts.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Perform sentiment analysis on these ${noteSamples.length} order notes:\n${JSON.stringify(noteSamples)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              satisfactionScore: {
                type: Type.INTEGER,
                description: 'Integer 0-100 reflecting overall customer satisfaction.',
              },
              overallMood: {
                type: Type.STRING,
                enum: ['Positive', 'Mixed', 'Needs Attention'],
              },
              summary: {
                type: Type.STRING,
                description: '1-2 sentence summary of customer satisfaction trends.',
              },
              themes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    theme: { type: Type.STRING },
                    sentiment: { type: Type.STRING, enum: ['positive', 'neutral', 'negative'] },
                    mentions: { type: Type.INTEGER },
                  },
                  required: ['theme', 'sentiment', 'mentions'],
                },
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    orderId: { type: Type.STRING },
                    customerName: { type: Type.STRING },
                    excerpt: { type: Type.STRING },
                    sentiment: { type: Type.STRING, enum: ['positive', 'neutral', 'negative'] },
                    reason: { type: Type.STRING },
                  },
                  required: ['orderId', 'customerName', 'excerpt', 'sentiment', 'reason'],
                },
              },
            },
            required: ['satisfactionScore', 'overallMood', 'summary', 'themes', 'items'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        satisfactionScore?: unknown;
        overallMood?: unknown;
        summary?: unknown;
        themes?: Array<{ theme?: unknown; sentiment?: unknown; mentions?: unknown }>;
        items?: Array<{
          orderId?: unknown;
          customerName?: unknown;
          excerpt?: unknown;
          sentiment?: unknown;
          reason?: unknown;
        }>;
      };

      const validSentiments = new Set(['positive', 'neutral', 'negative']);
      const items = (Array.isArray(parsed.items) ? parsed.items : [])
        .filter((item) => item && typeof item.orderId === 'string')
        .map((item) => {
          const sent =
            typeof item.sentiment === 'string' && validSentiments.has(item.sentiment)
              ? (item.sentiment as 'positive' | 'neutral' | 'negative')
              : 'neutral';
          return {
            orderId: item.orderId as string,
            customerName:
              typeof item.customerName === 'string' ? item.customerName : 'Customer',
            excerpt: typeof item.excerpt === 'string' ? item.excerpt : '',
            sentiment: sent,
            reason: typeof item.reason === 'string' ? item.reason : '',
          };
        });

      const counts = {
        positive: items.filter((i) => i.sentiment === 'positive').length,
        neutral: items.filter((i) => i.sentiment === 'neutral').length,
        negative: items.filter((i) => i.sentiment === 'negative').length,
      };

      const rawScore = Number(parsed.satisfactionScore);
      const satisfactionScore = Number.isFinite(rawScore)
        ? Math.min(100, Math.max(0, Math.round(rawScore)))
        : items.length > 0
          ? Math.round(
              (counts.positive * 100 + counts.neutral * 62 + counts.negative * 20) /
                items.length
            )
          : 0;

      const overallMood =
        parsed.overallMood === 'Positive' ||
        parsed.overallMood === 'Mixed' ||
        parsed.overallMood === 'Needs Attention'
          ? parsed.overallMood
          : satisfactionScore >= 75
            ? 'Positive'
            : satisfactionScore >= 50
              ? 'Mixed'
              : 'Needs Attention';

      const themes = (Array.isArray(parsed.themes) ? parsed.themes : [])
        .slice(0, 4)
        .filter((th) => th && typeof th.theme === 'string')
        .map((th) => ({
          theme: (th.theme as string).trim(),
          sentiment: (typeof th.sentiment === 'string' && validSentiments.has(th.sentiment)
            ? th.sentiment
            : 'neutral') as 'positive' | 'neutral' | 'negative',
          mentions: Math.max(1, Math.round(Number(th.mentions) || 1)),
        }));

      res.json({
        connected: true,
        source: 'gemini',
        scannedCount: noteSamples.length,
        analysis: {
          satisfactionScore,
          overallMood,
          summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
          counts,
          themes,
          items,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      res.status(502).json({
        connected: false,
        source: 'error',
        analysis: null,
        error: message,
      });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Voice Vyapari server running on http://0.0.0.0:${PORT}`);
  });
}

createApp();
