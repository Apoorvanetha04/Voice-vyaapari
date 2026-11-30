import { BarChart3, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, Order } from '../types.ts';
import {
  computeDailyRevenueAnalytics,
  type DailyRevenuePoint,
} from '../utils/revenueAnalytics.ts';

interface OwnerRevenueChartProps {
  orders: Order[];
  language: Language;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DailyRevenuePoint }>;
  ordersLabel: string;
  topDishLabel: string;
  noOrdersDay: string;
}

function RevenueTooltip({
  active,
  payload,
  ordersLabel,
  topDishLabel,
  noOrdersDay,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="bg-slate-900 text-white rounded-xl px-3.5 py-2.5 shadow-lg border border-slate-800 text-xs space-y-1">
      <p className="font-semibold text-slate-200">{point.fullDate}</p>
      <p className="font-mono text-base font-bold text-amber-400 tabular-nums">
        ₹{point.revenue}
      </p>
      {point.orderCount > 0 ? (
        <>
          <p className="text-slate-300 font-mono tabular-nums">
            {point.orderCount} {ordersLabel}
          </p>
          <p className="text-slate-300">
            <span className="text-slate-400">{topDishLabel}: </span>
            <span className="font-medium text-white">{point.topDish}</span>
          </p>
        </>
      ) : (
        <p className="text-slate-400">{noOrdersDay}</p>
      )}
    </div>
  );
}

export function OwnerRevenueChart({ orders, language }: OwnerRevenueChartProps) {
  const t = TRANSLATIONS[language];
  const locale = LANGUAGE_META[language].speechLocale;
  const [daysWindow, setDaysWindow] = useState<7 | 14>(7);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  const analytics = useMemo(
    () => computeDailyRevenueAnalytics(orders, daysWindow, locale),
    [orders, daysWindow, locale]
  );

  return (
    <section
      aria-label={t.analytics.title}
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {t.analytics.title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {t.analytics.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setDaysWindow(7)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                daysWindow === 7
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.analytics.range7d}
            </button>
            <button
              type="button"
              onClick={() => setDaysWindow(14)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                daysWindow === 14
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.analytics.range14d}
            </button>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                chartType === 'area'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.analytics.areaView}</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.analytics.barView}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Period KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4">
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-slate-500">
            {t.analytics.periodTotalLabel}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
            ₹{analytics.periodRevenue}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-slate-500">
            {t.analytics.avgDailyLabel}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-amber-700 tabular-nums">
            ₹{analytics.avgDailyRevenue}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-slate-500">
            {t.analytics.bestDayLabel}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-emerald-700 tabular-nums truncate">
            {analytics.bestDay
              ? `₹${analytics.bestDay.revenue} (${analytics.bestDay.label})`
              : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-slate-500">
            {t.analytics.activeDaysLabel}
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 tabular-nums">
            {analytics.activeDays} / {daysWindow}
          </p>
        </div>
      </div>

      {/* Recharts Daily Revenue Visualization */}
      <div className="h-64 sm:h-72 w-full mt-1">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart
              data={analytics.series}
              margin={{ top: 10, right: 10, left: -8, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val: number) => `₹${val}`}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={54}
              />
              <Tooltip
                cursor={{ fill: '#FEF3C7', opacity: 0.4 }}
                content={
                  <RevenueTooltip
                    ordersLabel={t.analytics.ordersLabel}
                    topDishLabel={t.analytics.topDishLabel}
                    noOrdersDay={t.analytics.noOrdersDay}
                  />
                }
              />
              {analytics.avgDailyRevenue > 0 ? (
                <ReferenceLine
                  y={analytics.avgDailyRevenue}
                  stroke="#059669"
                  strokeDasharray="4 4"
                />
              ) : null}
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {analytics.series.map((entry) => (
                  <Cell
                    key={entry.dateKey}
                    fill={
                      entry.isToday
                        ? '#B45309'
                        : entry.revenue > 0
                          ? '#D97706'
                          : '#CBD5E1'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart
              data={analytics.series}
              margin={{ top: 10, right: 10, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="vvRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: '#CBD5E1' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(val: number) => `₹${val}`}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
                width={54}
              />
              <Tooltip
                content={
                  <RevenueTooltip
                    ordersLabel={t.analytics.ordersLabel}
                    topDishLabel={t.analytics.topDishLabel}
                    noOrdersDay={t.analytics.noOrdersDay}
                  />
                }
              />
              {analytics.avgDailyRevenue > 0 ? (
                <ReferenceLine
                  y={analytics.avgDailyRevenue}
                  stroke="#059669"
                  strokeDasharray="4 4"
                />
              ) : null}
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#B45309"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#vvRevenueGradient)"
                activeDot={{ r: 5, fill: '#B45309', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        {t.analytics.footnote}
      </p>
    </section>
  );
}
