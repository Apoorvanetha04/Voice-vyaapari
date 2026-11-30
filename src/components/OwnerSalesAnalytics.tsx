import { IndianRupee, PieChart as PieChartIcon } from 'lucide-react';
import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  Language,
  Order,
  OrderStatus,
} from '../types.ts';
import {
  computeDailyRevenueAnalytics,
  type DishSalesStat,
} from '../utils/revenueAnalytics.ts';

interface OwnerSalesAnalyticsProps {
  orders: Order[];
  language: Language;
}

const DISH_BAR_COLORS = ['#B45309', '#D97706', '#059669', '#0284C7'];

interface DishTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DishSalesStat }>;
  unitsLabel: string;
  revenueShareLabel: string;
}

function DishRevenueTooltip({
  active,
  payload,
  unitsLabel,
  revenueShareLabel,
}: DishTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const dish = payload[0].payload;

  return (
    <div className="bg-slate-900 text-white rounded-xl px-3.5 py-2.5 shadow-lg border border-slate-800 text-xs space-y-1">
      <p className="font-semibold text-white">{dish.name}</p>
      <p className="font-mono text-base font-bold text-amber-400 tabular-nums">
        ₹{dish.revenue}
      </p>
      <p className="text-slate-300 font-mono tabular-nums">
        {dish.quantity} {unitsLabel} · {dish.sharePercent}% {revenueShareLabel}
      </p>
    </div>
  );
}

export function OwnerSalesAnalytics({
  orders,
  language,
}: OwnerSalesAnalyticsProps) {
  const t = TRANSLATIONS[language];
  const locale = LANGUAGE_META[language].speechLocale;

  const analytics = useMemo(
    () => computeDailyRevenueAnalytics(orders, 14, locale),
    [orders, locale]
  );

  const totalLangOrders =
    analytics.languageCounts.en +
    analytics.languageCounts.te +
    analytics.languageCounts.hi;

  const languageRows: Array<{
    key: Language;
    label: string;
    count: number;
    percent: number;
    barClass: string;
  }> = (['te', 'hi', 'en'] as Language[]).map((langKey) => {
    const count = analytics.languageCounts[langKey];
    const percent =
      totalLangOrders > 0 ? Math.round((count / totalLangOrders) * 100) : 0;
    const barClass =
      langKey === 'te'
        ? 'bg-amber-600'
        : langKey === 'hi'
          ? 'bg-emerald-600'
          : 'bg-sky-600';
    return {
      key: langKey,
      label: LANGUAGE_META[langKey].nativeLabel,
      count,
      percent,
      barClass,
    };
  });

  const statusOrder: OrderStatus[] = [
    'Completed',
    'Preparing',
    'Ready',
    'Accepted',
    'Pending',
    'Rejected',
  ];

  return (
    <section
      aria-label={t.salesAnalytics.title}
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {t.salesAnalytics.title}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {t.salesAnalytics.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 tabular-nums">
          <IndianRupee className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>
            {orders.length} total orders ({analytics.rejectedCount} rejected)
          </span>
        </div>
      </div>

      {/* Sales Performance Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
          <p className="text-xs font-medium text-slate-500">
            {t.salesAnalytics.aovLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            ₹{analytics.averageOrderValue}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
          <p className="text-xs font-medium text-slate-500">
            {t.salesAnalytics.dishesSoldLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums">
            {analytics.totalDishesSold}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
          <p className="text-xs font-medium text-slate-500">
            {t.salesAnalytics.completionRateLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
            {analytics.completionRate}%
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
          <p className="text-xs font-medium text-slate-500">
            {t.salesAnalytics.periodRevenueLabel}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            ₹{analytics.periodRevenue}
          </p>
        </div>
      </div>

      {/* Dish Revenue Chart (Recharts) + Language & Status Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 p-4">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              {t.salesAnalytics.dishChartTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {t.salesAnalytics.dishChartSubtitle}
            </p>
          </div>

          {analytics.topDishes.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500">
              {t.salesAnalytics.noSalesYet}
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.topDishes}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(val: number) => `₹${val}`}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={112}
                    tick={{ fontSize: 11, fill: '#1E293B', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#FEF3C7', opacity: 0.35 }}
                    content={
                      <DishRevenueTooltip
                        unitsLabel={t.salesAnalytics.unitsLabel}
                        revenueShareLabel={t.salesAnalytics.revenueShareLabel}
                      />
                    }
                  />
                  <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {analytics.topDishes.map((dish, idx) => (
                      <Cell
                        key={dish.name}
                        fill={DISH_BAR_COLORS[idx % DISH_BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 p-4 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {t.salesAnalytics.channelMixTitle}
            </h3>
            <p className="text-xs text-slate-500">
              {t.salesAnalytics.channelMixSubtitle}
            </p>
          </div>

          <div className="space-y-3">
            {languageRows.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{row.label}</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {row.count} ({row.percent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.barClass} transition-all`}
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-2">
            {statusOrder.map((status) => (
              <div
                key={status}
                className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-2"
              >
                <p className="text-[10px] font-medium text-slate-500 truncate">
                  {t.ownerPage.statuses[status]}
                </p>
                <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {analytics.statusCounts[status] ?? 0}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
