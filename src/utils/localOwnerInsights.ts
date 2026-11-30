import type { Language, Order, OwnerAiInsights } from '../types.ts';
import { computeDailyRevenueAnalytics } from './revenueAnalytics.ts';

export function buildLocalOwnerInsights(
  orders: Order[],
  language: Language
): OwnerAiInsights {
  const analytics = computeDailyRevenueAnalytics(orders, 7);
  const topDish = analytics.topDishes[0];
  const busiest = analytics.busiestHour;
  const growth = analytics.revenueGrowth;
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const totalNonRejected = Math.max(1, orders.filter((o) => o.status !== 'Rejected').length);
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const completionPct = Math.round((completedCount / totalNonRejected) * 100);

  const bestDayText = analytics.bestDay
    ? `${analytics.bestDay.label} (₹${analytics.bestDay.revenue})`
    : 'N/A';

  if (language === 'te') {
    return {
      headline: `గత 7 రోజుల్లో ${analytics.periodOrders} ఆర్డర్ల ద్వారా మొత్తం ₹${analytics.periodRevenue} ఆదాయం నమోదైంది.`,
      revenueInsight: `అత్యధిక ఆదాయం ${bestDayText} రోజున వచ్చింది. రోజువారీ సగటు ఆదాయం ₹${analytics.avgDailyRevenue}.`,
      demandForecast: topDish
        ? `రాబోయే షిఫ్ట్ కోసం ${topDish.name} ముడి సరుకులు ముందుగానే సిద్ధంగా ఉంచండి.`
        : 'రాబోయే ఆర్డర్ల కోసం ప్రధాన బిర్యానీ మరియు ఇడ్లీ స్టాక్ సిద్ధంగా ఉంచండి.',
      busiestHourSummary: busiest
        ? `${busiest.label} మధ్య ${busiest.orderCount} ఆర్డర్లు (₹${busiest.revenue}).`
        : 'ఇంకా పీక్ అవర్ డేటా లేదు.',
      topDishSummary: topDish
        ? `${topDish.name} · ${topDish.quantity} అమ్ముడయ్యాయి (₹${topDish.revenue}).`
        : 'ఇంకా డిష్ అమ్మకాలు లేవు.',
      growthRateSummary: `${growth.label} (ఇటీవలి ₹${growth.recentRevenue} vs మునుపటి ₹${growth.previousRevenue}).`,
      recommendations: [
        {
          tag: 'కిచెన్ క్యూ',
          title:
            pendingCount > 0
              ? `${pendingCount} పెండింగ్ ఆర్డర్లను త్వరగా ఆమోదించండి`
              : 'కిచెన్ క్యూ నియంత్రణలో ఉంది',
          detail:
            pendingCount > 0
              ? 'వేచి ఉన్న కస్టమర్ ఆర్డర్లను Accept చేసి తయారీ సమయాన్ని తగ్గించండి.'
              : 'అన్ని కస్టమర్ ఆర్డర్లు సకాలంలో ప్రాసెస్ అవుతున్నాయి.',
        },
        {
          tag: 'టాప్ డిష్',
          title: topDish ? `${topDish.name} కాంబో ప్రోత్సహించండి` : 'మెనూ బెస్ట్ సెల్లర్స్',
          detail: topDish
            ? `${topDish.name} కస్టమర్లకు బాగా నచ్చుతోంది; దీనితో ఇడ్లీ లేదా కర్రీ కాంబో అందించండి.`
            : 'వెజ్ మరియు చికెన్ బిర్యానీ ఆర్డర్లను పెంచండి.',
        },
        {
          tag: 'ఆర్డర్ పూర్తి రేటు',
          title: `డెలివరీ & పూర్తి రేటు: ${completionPct}%`,
          detail:
            'తెలుగు, హిందీ, ఇంగ్లీష్ వాయిస్ ఆర్డర్లను సకాలంలో పూర్తి చేసి కస్టమర్ సంతృప్తిని పెంచండి.',
        },
      ],
    };
  }

  if (language === 'hi') {
    return {
      headline: `पिछले 7 दिनों में ${analytics.periodOrders} ऑर्डर से कुल ₹${analytics.periodRevenue} का राजस्व दर्ज हुआ।`,
      revenueInsight: `सबसे अधिक आय ${bestDayText} को हुई और सक्रिय दिनों का औसत ₹${analytics.avgDailyRevenue} रहा।`,
      demandForecast: topDish
        ? `अगले पीक समय से पहले ${topDish.name} की तैयारी और पैकिंग सामग्री पहले से तैयार रखें।`
        : 'लंच और डिनर पीक आवर्स के लिए बिरयानी और इडली बैटर तैयार रखें।',
      busiestHourSummary: busiest
        ? `${busiest.label} के बीच ${busiest.orderCount} ऑर्डर (₹${busiest.revenue})।`
        : 'अभी कोई पीक ऑवर डेटा नहीं है।',
      topDishSummary: topDish
        ? `${topDish.name} · ${topDish.quantity} यूनिट (₹${topDish.revenue})।`
        : 'अभी कोई डिश बिक्री नहीं हुई।',
      growthRateSummary: `${growth.label} (हालिया ₹${growth.recentRevenue} बनाम पिछला ₹${growth.previousRevenue})।`,
      recommendations: [
        {
          tag: 'किचन एक्शन',
          title:
            pendingCount > 0
              ? `${pendingCount} पेंडिंग ऑर्डर तुरंत स्वीकार करें`
              : 'किचन कतार सुचारू चल रही है',
          detail:
            pendingCount > 0
              ? 'प्रतीक्षा समय कम करने के लिए पेंडिंग ऑर्डर को Accept या Preparing में बदलें।'
              : 'सभी कन्फर्म ऑर्डर समय पर तैयार हो रहे हैं।',
        },
        {
          tag: 'मेनू इनसाइट',
          title: topDish ? `${topDish.name} की मांग सबसे अधिक` : 'मेनू संतुलन बनाए रखें',
          detail: topDish
            ? `${topDish.name} ने ₹${topDish.revenue} का योगदान दिया है; इसे मेनू में हमेशा उपलब्ध रखें।`
            : 'सभी लोकप्रिय व्यंजनों की उपलब्धता चालू रखें।',
        },
        {
          tag: 'पूर्णता दर',
          title: `ऑर्डर पूर्णता दर: ${completionPct}%`,
          detail:
            'समय पर पैकिंग और प्रिंट रसीद के साथ हिंदी, तेलुगु व अंग्रेज़ी ग्राहकों का भरोसा बढ़ाएं।',
        },
      ],
    };
  }

  return {
    headline: `Recorded ₹${analytics.periodRevenue} across ${analytics.periodOrders} confirmed orders over the last 7 days.`,
    revenueInsight: `Peak daily revenue occurred on ${bestDayText}, averaging ₹${analytics.avgDailyRevenue} per active day.`,
    demandForecast: topDish
      ? `Pre-portion ingredients for ${topDish.name} ahead of ${busiest ? busiest.label : 'dinner rush'}, as it drives ${topDish.sharePercent}% of dish revenue.`
      : 'Keep core biryani and idli batches prepped for peak lunch and dinner slots.',
    busiestHourSummary: busiest
      ? `${busiest.label} — ${busiest.orderCount} orders (₹${busiest.revenue}).`
      : 'No hourly order data yet.',
    topDishSummary: topDish
      ? `${topDish.name} — ${topDish.quantity} sold (₹${topDish.revenue}, ${topDish.sharePercent}% share).`
      : 'No dish sales recorded yet.',
    growthRateSummary: `${growth.label} (₹${growth.recentRevenue} recent vs ₹${growth.previousRevenue} prior).`,
    recommendations: [
      {
        tag: 'Kitchen Queue',
        title:
          pendingCount > 0
            ? `Action ${pendingCount} pending order${pendingCount > 1 ? 's' : ''}`
            : 'Order queue is up to date',
        detail:
          pendingCount > 0
            ? 'Move pending tickets into Accepted or Preparing to keep kitchen turnaround brisk.'
            : 'No unacknowledged orders waiting in the pending queue right now.',
      },
      {
        tag: 'Menu Focus',
        title: topDish
          ? `Keep ${topDish.name} marked available`
          : 'Monitor dish availability',
        detail: topDish
          ? `${topDish.name} generated ₹${topDish.revenue} across recent orders — bundle with Idli or Paneer Curry to lift ticket size.`
          : 'Ensure all 4 core Cloud Kitchen items stay toggled available before peak hours.',
      },
      {
        tag: 'Fulfillment',
        title: `${completionPct}% order completion rate`,
        detail:
          'Review customer feedback and order notes in Customer Sentiment to keep food temperature and packaging consistent.',
      },
    ],
  };
}
