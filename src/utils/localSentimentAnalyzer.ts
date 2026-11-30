import type {
  CustomerFeedbackEntry,
  CustomerSentimentAnalysis,
  Language,
  Order,
  OrderSentimentItem,
  SentimentLabel,
} from '../types.ts';

const POSITIVE_MARKERS = [
  'loved',
  'love',
  'best',
  'awesome',
  'great',
  'delicious',
  'tasty',
  'fresh',
  'super',
  'good',
  'quick',
  'soft',
  'బాగుంటుంది',
  'బాగుంది',
  'మృదువుగా',
  'ఫ్రెష్',
  'చాలా బాగుంది',
  'स्वादिष्ट',
  'अच्छा',
  'बढ़िया',
];

const NEGATIVE_MARKERS = [
  'leaked',
  'leak',
  'lukewarm',
  'cold',
  'late',
  'delay',
  'delayed',
  'slow',
  'bad',
  'salty',
  'problem',
  'missing',
  'ఆలస్యమైంది',
  'చల్లగా',
  'देर',
  'ठंडा',
  'खराब',
];

function classifyText(
  text: string,
  rating?: number
): { sentiment: SentimentLabel; reason: string } {
  if (typeof rating === 'number') {
    if (rating >= 4) {
      return {
        sentiment: 'positive',
        reason: `Customer rated ${rating}/5 stars and shared positive feedback.`,
      };
    }
    if (rating <= 2) {
      return {
        sentiment: 'negative',
        reason: `Customer rated ${rating}/5 stars — needs kitchen follow-up.`,
      };
    }
  }

  const lower = text.toLowerCase();
  const hasNeg = NEGATIVE_MARKERS.some((kw) => lower.includes(kw));
  const hasPos = POSITIVE_MARKERS.some((kw) => lower.includes(kw));

  if (hasNeg && !hasPos) {
    return {
      sentiment: 'negative',
      reason: 'Mentions delivery delay, temperature, or packaging issue.',
    };
  }
  if (hasNeg && hasPos) {
    return {
      sentiment: 'neutral',
      reason: 'Mixed praise and improvement feedback.',
    };
  }
  if (hasPos) {
    return {
      sentiment: 'positive',
      reason: 'Expresses satisfaction with dish taste or freshness.',
    };
  }
  return {
    sentiment: 'neutral',
    reason: 'Standard preparation or packaging instruction.',
  };
}

export function buildLocalCustomerSentiment(
  orders: Order[],
  language: Language,
  feedbackList: CustomerFeedbackEntry[] = []
): CustomerSentimentAnalysis {
  const feedbackItems: OrderSentimentItem[] = feedbackList.slice(0, 15).map((fb) => {
    const { sentiment, reason } = classifyText(fb.comment, fb.rating);
    return {
      orderId: fb.orderId ? `${fb.orderId} (${fb.rating}★)` : `${fb.id} (${fb.rating}★)`,
      customerName: fb.customerName,
      excerpt: fb.comment,
      sentiment,
      reason,
    };
  });

  const orderItems: OrderSentimentItem[] = orders
    .filter((o) => Boolean((o.customerNote && o.customerNote.trim()) || (o.transcript && o.transcript.trim())))
    .slice(0, 15)
    .map((order) => {
      const rawText = (order.customerNote?.trim() || order.transcript?.trim() || '').slice(0, 180);
      const { sentiment, reason } = classifyText(rawText);
      return {
        orderId: order.id,
        customerName: order.customerName,
        excerpt: rawText,
        sentiment,
        reason,
      };
    });

  const items = [...feedbackItems, ...orderItems].slice(0, 20);

  let positive = 0;
  let neutral = 0;
  let negative = 0;
  for (const item of items) {
    if (item.sentiment === 'positive') positive += 1;
    else if (item.sentiment === 'negative') negative += 1;
    else neutral += 1;
  }

  const total = Math.max(1, items.length);
  const satisfactionScore = Math.round(((positive * 100 + neutral * 62 + negative * 20) / total));
  const overallMood: CustomerSentimentAnalysis['overallMood'] =
    satisfactionScore >= 75
      ? 'Positive'
      : satisfactionScore >= 50
        ? 'Mixed'
        : 'Needs Attention';

  let summary = '';
  if (language === 'te') {
    summary = `${items.length} ఆర్డర్ నోట్స్ & కస్టమర్ ఫీడ్‌బ్యాక్‌లో ${positive} సానుకూల, ${neutral} తటస్థ మరియు ${negative} మెరుగుదల సూచనలు గుర్తించబడ్డాయి (సంతృప్తి స్కోర్: ${satisfactionScore}/100).`;
  } else if (language === 'hi') {
    summary = `${items.length} ऑर्डर नोट्स व ग्राहक फ़ीडबैक में ${positive} सकारात्मक, ${neutral} तटस्थ और ${negative} सुधार संबंधी प्रतिक्रियाएं मिलीं (संतुष्टि स्कोर: ${satisfactionScore}/100)।`;
  } else {
    summary = `Scanned ${items.length} recent order notes & customer reviews: ${positive} positive, ${neutral} neutral, and ${negative} needing kitchen/packaging attention (${satisfactionScore}/100 satisfaction).`;
  }

  return {
    satisfactionScore,
    overallMood,
    summary,
    counts: { positive, neutral, negative },
    themes: [
      { theme: 'Taste & Freshness', sentiment: 'positive', mentions: Math.max(1, positive) },
      { theme: 'Spice & Packing Requests', sentiment: 'neutral', mentions: Math.max(1, neutral) },
      { theme: 'Delivery & Seal Quality', sentiment: negative > 0 ? 'negative' : 'positive', mentions: negative },
    ],
    items,
  };
}
