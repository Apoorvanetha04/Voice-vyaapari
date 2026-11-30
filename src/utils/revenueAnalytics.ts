import type { Order, OrderStatus } from '../types.ts';

export interface DailyRevenuePoint {
  dateKey: string;
  label: string;
  fullDate: string;
  revenue: number;
  orderCount: number;
  topDish: string;
  isToday: boolean;
}

export interface DishSalesStat {
  name: string;
  quantity: number;
  revenue: number;
  sharePercent: number;
}

export interface BusiestHourStat {
  hour24: number;
  label: string;
  orderCount: number;
  revenue: number;
}

export interface RevenueGrowthStat {
  percent: number | null;
  label: string;
  direction: 'up' | 'down' | 'flat';
  recentRevenue: number;
  previousRevenue: number;
}

export interface RevenueAnalyticsSummary {
  series: DailyRevenuePoint[];
  periodRevenue: number;
  periodOrders: number;
  activeDays: number;
  avgDailyRevenue: number;
  averageOrderValue: number;
  totalDishesSold: number;
  completionRate: number;
  rejectedCount: number;
  bestDay: DailyRevenuePoint | null;
  busiestHour: BusiestHourStat | null;
  revenueGrowth: RevenueGrowthStat;
  topDishes: DishSalesStat[];
  languageCounts: Record<'en' | 'te' | 'hi', number>;
  statusCounts: Record<OrderStatus, number>;
}

function formatHourRange(hour24: number): string {
  const fmt = (h: number) => {
    const normalized = ((h % 24) + 24) % 24;
    const suffix = normalized >= 12 ? 'PM' : 'AM';
    const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
    return `${hour12}:00 ${suffix}`;
  };
  return `${fmt(hour24)} – ${fmt(hour24 + 1)}`;
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeDailyRevenueAnalytics(
  orders: Order[],
  daysWindow: 7 | 14 = 7,
  locale = 'en-IN'
): RevenueAnalyticsSummary {
  const validOrders = orders.filter((order) => order.status !== 'Rejected');
  const rejectedCount = orders.filter((order) => order.status === 'Rejected').length;
  const completedCount = orders.filter((order) => order.status === 'Completed').length;

  const statusCounts: Record<OrderStatus, number> = {
    Pending: 0,
    Accepted: 0,
    Preparing: 0,
    Ready: 0,
    Completed: 0,
    Rejected: 0,
  };
  for (const order of orders) {
    statusCounts[order.status] = (statusCounts[order.status] ?? 0) + 1;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toLocalDateKey(today);

  const buckets = new Map<
    string,
    {
      revenue: number;
      orderCount: number;
      dishQty: Map<string, number>;
    }
  >();

  const hourlyBuckets = new Map<number, { orderCount: number; revenue: number }>();
  const overallDishStats = new Map<string, { quantity: number; revenue: number }>();
  const languageCounts: Record<'en' | 'te' | 'hi', number> = {
    en: 0,
    te: 0,
    hi: 0,
  };

  let totalDishesSold = 0;

  for (const order of validOrders) {
    if (order.language === 'en' || order.language === 'te' || order.language === 'hi') {
      languageCounts[order.language] += 1;
    }

    const parsedDate = new Date(order.createdAt);
    if (Number.isNaN(parsedDate.getTime())) continue;
    const key = toLocalDateKey(parsedDate);

    const hour24 = parsedDate.getHours();
    const hourEntry = hourlyBuckets.get(hour24) ?? { orderCount: 0, revenue: 0 };
    hourEntry.orderCount += 1;
    hourEntry.revenue += order.totalAmount;
    hourlyBuckets.set(hour24, hourEntry);

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { revenue: 0, orderCount: 0, dishQty: new Map() };
      buckets.set(key, bucket);
    }

    bucket.revenue += order.totalAmount;
    bucket.orderCount += 1;

    for (const item of order.items) {
      totalDishesSold += item.quantity;
      bucket.dishQty.set(
        item.name,
        (bucket.dishQty.get(item.name) ?? 0) + item.quantity
      );
      const current = overallDishStats.get(item.name) ?? {
        quantity: 0,
        revenue: 0,
      };
      current.quantity += item.quantity;
      current.revenue += item.lineTotal;
      overallDishStats.set(item.name, current);
    }
  }

  const series: DailyRevenuePoint[] = [];
  for (let offset = daysWindow - 1; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dateKey = toLocalDateKey(d);
    const bucket = buckets.get(dateKey);

    let topDish = '—';
    if (bucket && bucket.dishQty.size > 0) {
      let maxQty = -1;
      for (const [dishName, qty] of bucket.dishQty.entries()) {
        if (qty > maxQty) {
          maxQty = qty;
          topDish = dishName;
        }
      }
    }

    const label = d.toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
    });
    const fullDate = d.toLocaleDateString(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    series.push({
      dateKey,
      label,
      fullDate,
      revenue: bucket?.revenue ?? 0,
      orderCount: bucket?.orderCount ?? 0,
      topDish,
      isToday: dateKey === todayKey,
    });
  }

  const periodRevenue = series.reduce((sum, pt) => sum + pt.revenue, 0);
  const periodOrders = series.reduce((sum, pt) => sum + pt.orderCount, 0);
  const activeDays = series.filter((pt) => pt.orderCount > 0).length;
  const avgDailyRevenue =
    activeDays > 0 ? Math.round(periodRevenue / activeDays) : 0;

  const totalConfirmedRevenue = validOrders.reduce(
    (sum, o) => sum + o.totalAmount,
    0
  );
  const averageOrderValue =
    validOrders.length > 0
      ? Math.round(totalConfirmedRevenue / validOrders.length)
      : 0;

  const completionRate =
    validOrders.length > 0
      ? Math.round((completedCount / validOrders.length) * 100)
      : 0;

  let bestDay: DailyRevenuePoint | null = null;
  for (const pt of series) {
    if (pt.revenue > 0 && (!bestDay || pt.revenue > bestDay.revenue)) {
      bestDay = pt;
    }
  }

  let busiestHour: BusiestHourStat | null = null;
  for (const [hour24, stats] of hourlyBuckets.entries()) {
    if (
      !busiestHour ||
      stats.orderCount > busiestHour.orderCount ||
      (stats.orderCount === busiestHour.orderCount && stats.revenue > busiestHour.revenue)
    ) {
      busiestHour = {
        hour24,
        label: formatHourRange(hour24),
        orderCount: stats.orderCount,
        revenue: stats.revenue,
      };
    }
  }

  // Compare recent half of active/recent days vs prior days for Revenue Growth Rate
  const midpoint = Math.floor(series.length / 2);
  const earlierSlice = series.slice(0, midpoint);
  const recentSlice = series.slice(midpoint);
  const previousRevenue = earlierSlice.reduce((sum, pt) => sum + pt.revenue, 0);
  const recentRevenue = recentSlice.reduce((sum, pt) => sum + pt.revenue, 0);

  let revenueGrowth: RevenueGrowthStat;
  if (previousRevenue > 0) {
    const rawPct = ((recentRevenue - previousRevenue) / previousRevenue) * 100;
    const rounded = Math.round(rawPct * 10) / 10;
    revenueGrowth = {
      percent: rounded,
      label: `${rounded > 0 ? '+' : ''}${rounded}%`,
      direction: rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat',
      recentRevenue,
      previousRevenue,
    };
  } else if (recentRevenue > 0) {
    revenueGrowth = {
      percent: 100,
      label: '+100%',
      direction: 'up',
      recentRevenue,
      previousRevenue,
    };
  } else {
    revenueGrowth = {
      percent: 0,
      label: '0%',
      direction: 'flat',
      recentRevenue,
      previousRevenue,
    };
  }

  const topDishes: DishSalesStat[] = Array.from(overallDishStats.entries())
    .map(([name, stats]) => ({
      name,
      quantity: stats.quantity,
      revenue: stats.revenue,
      sharePercent:
        totalConfirmedRevenue > 0
          ? Math.round((stats.revenue / totalConfirmedRevenue) * 100)
          : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    series,
    periodRevenue,
    periodOrders,
    activeDays,
    avgDailyRevenue,
    averageOrderValue,
    totalDishesSold,
    completionRate,
    rejectedCount,
    bestDay,
    busiestHour,
    revenueGrowth,
    topDishes,
    languageCounts,
    statusCounts,
  };
}
