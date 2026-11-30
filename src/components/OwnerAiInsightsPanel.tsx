import {
  AlertCircle,
  Award,
  Clock,
  Loader2,
  RefreshCw,
  Sparkles,
  Square,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  Language,
  Order,
  OwnerAiInsights,
  OwnerInsightsResponse,
} from '../types.ts';
import { buildLocalOwnerInsights } from '../utils/localOwnerInsights.ts';
import { computeDailyRevenueAnalytics } from '../utils/revenueAnalytics.ts';

interface OwnerAiInsightsPanelProps {
  orders: Order[];
  language: Language;
}

export function OwnerAiInsightsPanel({
  orders,
  language,
}: OwnerAiInsightsPanelProps) {
  const t = TRANSLATIONS[language];
  const locale = LANGUAGE_META[language].speechLocale;

  const [geminiConnected, setGeminiConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<OwnerAiInsights | null>(null);
  const [sourceMode, setSourceMode] = useState<'gemini' | 'simulated' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const analytics = useMemo(
    () => computeDailyRevenueAnalytics(orders, 7, locale),
    [orders, locale]
  );

  const topDish = analytics.topDishes[0] ?? null;

  // Compact signature of orders + language so automated Gemini processing re-runs on real changes
  const orderSignature = useMemo(() => {
    const rev = orders.reduce(
      (sum, o) => sum + (o.status === 'Rejected' ? 0 : o.totalAmount),
      0
    );
    return `${language}|${orders.length}|${rev}|${orders.map((o) => `${o.id}:${o.status}`).join(',')}`;
  }, [orders, language]);

  const lastAutoRunSignatureRef = useRef<string | null>(null);

  const runGeminiAnalysis = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    try {
      const response = await fetch('/api/owner-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orders: orders.slice(0, 150),
          trendMetrics: {
            busiestHour: analytics.busiestHour,
            revenueGrowth: analytics.revenueGrowth,
          },
          language,
        }),
      });

      const data = (await response.json()) as OwnerInsightsResponse;
      setGeminiConnected(data.connected);

      if (data.source === 'gemini' && data.insights) {
        setInsights(data.insights);
        setSourceMode('gemini');
      } else {
        setErrorMessage(
          data.error || 'Gemini AI is not configured on the server.'
        );
        setInsights(buildLocalOwnerInsights(orders, language));
        setSourceMode('simulated');
      }
    } catch {
      setGeminiConnected(false);
      setErrorMessage('Could not reach the AI insights server endpoint.');
      setInsights(buildLocalOwnerInsights(orders, language));
      setSourceMode('simulated');
    } finally {
      setLoading(false);
    }
  }, [
    orders,
    analytics.busiestHour,
    analytics.revenueGrowth,
    language,
    speechSynthesisSupported,
  ]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (!active) return;
        const configured = Boolean(data.geminiConfigured);
        setGeminiConnected(configured);
        if (!configured) {
          setInsights(buildLocalOwnerInsights(orders, language));
          setSourceMode('simulated');
          lastAutoRunSignatureRef.current = orderSignature;
        }
      })
      .catch(() => {
        if (!active) return;
        setGeminiConnected(false);
        setInsights(buildLocalOwnerInsights(orders, language));
        setSourceMode('simulated');
      });

    return () => {
      active = false;
      if (speechSynthesisSupported) {
        window.speechSynthesis.cancel();
      }
    };
    // Run initial health check once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speechSynthesisSupported]);

  // Automatically process order trends with Gemini when connected and order data or language changes
  useEffect(() => {
    if (geminiConnected === true) {
      if (lastAutoRunSignatureRef.current !== orderSignature) {
        lastAutoRunSignatureRef.current = orderSignature;
        void runGeminiAnalysis();
      }
    } else if (geminiConnected === false && sourceMode === 'simulated') {
      setInsights(buildLocalOwnerInsights(orders, language));
    }
  }, [
    geminiConnected,
    orderSignature,
    runGeminiAnalysis,
    sourceMode,
    orders,
    language,
  ]);

  const handleToggleSpeak = () => {
    if (!speechSynthesisSupported || !insights) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const spokenText = [
      `${t.aiInsights.busiestHourLabel}: ${insights.busiestHourSummary}`,
      `${t.aiInsights.topSellingDishLabel}: ${insights.topDishSummary}`,
      `${t.aiInsights.revenueGrowthLabel}: ${insights.growthRateSummary}`,
      insights.headline,
      insights.revenueInsight,
      insights.demandForecast,
    ]
      .filter(Boolean)
      .join(' ');

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = LANGUAGE_META[language].speechLocale;
      utterance.rate = 0.98;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  return (
    <section
      aria-label={t.aiInsights.title}
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between h-full"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                {t.aiInsights.title}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {t.aiInsights.subtitle}
            </p>
          </div>

          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border whitespace-nowrap ${
              geminiConnected
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            {geminiConnected
              ? t.orderPage.geminiConnectedLabel
              : t.orderPage.geminiDisconnectedLabel}
          </span>
        </div>

        {/* Automated Summary Highlight Cards: Busiest Hour, Top Selling Dish, Revenue Growth Rate */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3 flex items-start gap-3">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {t.aiInsights.busiestHourLabel}
                </p>
                <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {analytics.busiestHour ? analytics.busiestHour.label : '—'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700 leading-snug">
                {insights?.busiestHourSummary ||
                  (analytics.busiestHour
                    ? `${analytics.busiestHour.orderCount} orders (₹${analytics.busiestHour.revenue})`
                    : '—')}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3 flex items-start gap-3">
            <Award className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {t.aiInsights.topSellingDishLabel}
                </p>
                <span className="font-mono text-xs font-bold text-emerald-800 tabular-nums truncate">
                  {topDish ? `${topDish.name} (₹${topDish.revenue})` : '—'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700 leading-snug">
                {insights?.topDishSummary ||
                  (topDish ? `${topDish.quantity} portions sold` : '—')}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-3 flex items-start gap-3">
            <TrendingUp className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {t.aiInsights.revenueGrowthLabel}
                </p>
                <span
                  className={`font-mono text-xs font-bold tabular-nums ${
                    analytics.revenueGrowth.direction === 'up'
                      ? 'text-emerald-700'
                      : analytics.revenueGrowth.direction === 'down'
                        ? 'text-rose-700'
                        : 'text-slate-700'
                  }`}
                >
                  {analytics.revenueGrowth.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700 leading-snug">
                {insights?.growthRateSummary ||
                  `₹${analytics.revenueGrowth.recentRevenue} vs ₹${analytics.revenueGrowth.previousRevenue}`}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void runGeminiAnalysis()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {loading ? t.aiInsights.analyzingBtn : t.aiInsights.refreshBtn}
            </span>
          </button>

          {insights && speechSynthesisSupported ? (
            <button
              type="button"
              onClick={handleToggleSpeak}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isSpeaking
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              {isSpeaking ? (
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {isSpeaking
                  ? t.aiInsights.stopReadingBtn
                  : t.aiInsights.readAloudBtn}
              </span>
            </button>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {insights ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                {sourceMode === 'gemini'
                  ? t.aiInsights.geminiBadge
                  : t.aiInsights.simulatedBadge}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
              {insights.headline}
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              {insights.revenueInsight}
            </p>
            <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">
                {t.aiInsights.forecastLabel}:{' '}
              </span>
              {insights.demandForecast}
            </div>
          </div>
        ) : null}

        {insights && insights.recommendations.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              {t.aiInsights.recommendationsLabel}
            </p>
            <div className="space-y-1.5">
              {insights.recommendations.map((rec, idx) => (
                <div
                  key={`${rec.tag}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {rec.tag}
                    </span>
                    <p className="text-xs font-semibold text-slate-900">
                      {rec.title}
                    </p>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed">
                    {rec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
