import {
  AlertCircle,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CustomerFeedbackEntry,
  CustomerSentimentAnalysis,
  CustomerSentimentResponse,
  Language,
  Order,
  SentimentLabel,
} from '../types.ts';
import { buildLocalCustomerSentiment } from '../utils/localSentimentAnalyzer.ts';

interface OwnerSentimentPanelProps {
  orders: Order[];
  feedbackList: CustomerFeedbackEntry[];
  language: Language;
}

const SENTIMENT_COLORS: Record<SentimentLabel, string> = {
  positive: '#059669',
  neutral: '#D97706',
  negative: '#E11D48',
};

const SENTIMENT_BADGE_CLASSES: Record<SentimentLabel, string> = {
  positive: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  neutral: 'bg-amber-50 border-amber-200 text-amber-800',
  negative: 'bg-rose-50 border-rose-200 text-rose-800',
};

export function OwnerSentimentPanel({
  orders,
  feedbackList,
  language,
}: OwnerSentimentPanelProps) {
  const t = TRANSLATIONS[language];
  const [geminiConnected, setGeminiConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CustomerSentimentAnalysis | null>(null);
  const [sourceMode, setSourceMode] = useState<'gemini' | 'simulated' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const notesSignature = useMemo(() => {
    const ordersPart = orders
      .slice(0, 20)
      .map((o) => `${o.id}:${o.customerNote ?? ''}:${o.transcript ?? ''}`)
      .join('|');
    const feedbackPart = feedbackList
      .slice(0, 20)
      .map((fb) => `${fb.id}:${fb.rating}:${fb.comment}`)
      .join('|');
    return `${language}|${ordersPart}|${feedbackPart}`;
  }, [orders, feedbackList, language]);

  const lastScannedRef = useRef<string | null>(null);

  const runSentimentScan = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/customer-sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orders: orders.slice(0, 30).map((o) => ({
            id: o.id,
            customerName: o.customerName,
            customerNote: o.customerNote,
            transcript: o.transcript,
          })),
          feedbackList: feedbackList.slice(0, 30).map((fb) => ({
            id: fb.id,
            orderId: fb.orderId,
            customerName: fb.customerName,
            rating: fb.rating,
            comment: fb.comment,
            tags: fb.tags,
          })),
          language,
        }),
      });

      const data = (await response.json()) as CustomerSentimentResponse;
      setGeminiConnected(data.connected);

      if (data.source === 'gemini' && data.analysis) {
        setAnalysis(data.analysis);
        setSourceMode('gemini');
      } else {
        setErrorMessage(
          data.error || 'GEMINI_API_KEY is not configured on the server.'
        );
        setAnalysis(buildLocalCustomerSentiment(orders, language, feedbackList));
        setSourceMode('simulated');
      }
    } catch {
      setGeminiConnected(false);
      setErrorMessage('Could not reach the sentiment analysis endpoint.');
      setAnalysis(buildLocalCustomerSentiment(orders, language, feedbackList));
      setSourceMode('simulated');
    } finally {
      setLoading(false);
    }
  }, [orders, feedbackList, language]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (!active) return;
        const configured = Boolean(data.geminiConfigured);
        setGeminiConnected(configured);
        if (!configured) {
          setAnalysis(buildLocalCustomerSentiment(orders, language, feedbackList));
          setSourceMode('simulated');
          lastScannedRef.current = notesSignature;
        }
      })
      .catch(() => {
        if (!active) return;
        setGeminiConnected(false);
        setAnalysis(buildLocalCustomerSentiment(orders, language, feedbackList));
        setSourceMode('simulated');
      });

    return () => {
      active = false;
    };
    // Initial health check on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (geminiConnected === true) {
      if (lastScannedRef.current !== notesSignature) {
        lastScannedRef.current = notesSignature;
        void runSentimentScan();
      }
    } else if (geminiConnected === false && sourceMode === 'simulated') {
      setAnalysis(buildLocalCustomerSentiment(orders, language, feedbackList));
    }
  }, [
    geminiConnected,
    notesSignature,
    runSentimentScan,
    sourceMode,
    orders,
    feedbackList,
    language,
  ]);

  const chartData = useMemo(() => {
    if (!analysis) return [];
    return [
      {
        key: 'positive' as SentimentLabel,
        name: t.sentiment.positiveLabel,
        value: analysis.counts.positive,
      },
      {
        key: 'neutral' as SentimentLabel,
        name: t.sentiment.neutralLabel,
        value: analysis.counts.neutral,
      },
      {
        key: 'negative' as SentimentLabel,
        name: t.sentiment.negativeLabel,
        value: analysis.counts.negative,
      },
    ].filter((d) => d.value > 0);
  }, [analysis, t]);

  const getSentimentLabel = (sentiment: SentimentLabel): string => {
    if (sentiment === 'positive') return t.sentiment.positiveLabel;
    if (sentiment === 'negative') return t.sentiment.negativeLabel;
    return t.sentiment.neutralLabel;
  };

  return (
    <section
      aria-label={t.sentiment.title}
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareHeart
              className="w-4 h-4 text-emerald-700 shrink-0"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {t.sentiment.title}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {t.sentiment.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border whitespace-nowrap ${
              sourceMode === 'gemini'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {sourceMode === 'gemini'
              ? t.sentiment.geminiBadge
              : t.sentiment.fallbackBadge}
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={() => void runSentimentScan()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {loading ? t.sentiment.scanningBtn : t.sentiment.scanBtn}
            </span>
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {!analysis || analysis.items.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500">
          {t.sentiment.emptyNotes}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Recharts Donut Chart + Satisfaction Score & Themes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={60}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={SENTIMENT_COLORS[entry.key]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [
                        String(val ?? 0),
                        String(name ?? ''),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                    {analysis.satisfactionScore}
                  </span>
                  <span className="text-[10px] font-medium text-slate-500">
                    / 100
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-2.5 w-full">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    {t.sentiment.scoreLabel}
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {t.sentiment.moodLabels[analysis.overallMood]}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                      {t.sentiment.positiveLabel}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {analysis.counts.positive}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                      {t.sentiment.neutralLabel}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {analysis.counts.neutral}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                      {t.sentiment.negativeLabel}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {analysis.counts.negative}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {analysis.summary}
            </p>

            {analysis.themes.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  {t.sentiment.themesTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                  {analysis.themes.map((th, idx) => (
                    <div
                      key={`${th.theme}-${idx}`}
                      className="rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-slate-800 truncate">
                        {th.theme}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${
                          SENTIMENT_BADGE_CLASSES[th.sentiment]
                        }`}
                      >
                        {getSentimentLabel(th.sentiment)} · {th.mentions}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right: Scanned Order Notes & Feedback List */}
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-semibold text-slate-700">
              {t.sentiment.notesTitle}
            </p>
            <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {analysis.items.map((item) => (
                <li
                  key={item.orderId}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {item.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-800">
                        {item.customerName}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${
                        SENTIMENT_BADGE_CLASSES[item.sentiment]
                      }`}
                    >
                      {getSentimentLabel(item.sentiment)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-900">
                    “{item.excerpt}”
                  </p>
                  {item.reason ? (
                    <p className="text-[11px] text-slate-500">{item.reason}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
