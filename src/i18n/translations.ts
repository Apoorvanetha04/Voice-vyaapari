import type { Language, OrderStatus } from '../types.ts';

export const LANGUAGE_META: Record<
  Language,
  { label: string; nativeLabel: string; speechLocale: string; shortCode: string }
> = {
  en: { label: 'English', nativeLabel: 'English', speechLocale: 'en-IN', shortCode: 'EN' },
  te: { label: 'Telugu', nativeLabel: 'తెలుగు', speechLocale: 'te-IN', shortCode: 'తె' },
  hi: { label: 'Hindi', nativeLabel: 'हिन्दी', speechLocale: 'hi-IN', shortCode: 'हि' },
};

export interface Translations {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    order: string;
    owner: string;
  };
  home: {
    kicker: string;
    heroDescription: string;
    primaryCta: string;
    secondaryCta: string;
    capabilitiesTitle: string;
    capabilities: Array<{ title: string; detail: string }>;
    menuPreviewTitle: string;
    menuPreviewSubtitle: string;
    orderNow: string;
    footerNote: string;
  };
  orderPage: {
    title: string;
    subtitle: string;
    voiceAssistantTitle: string;
    speakHint: string;
    startMic: string;
    stopMic: string;
    listening: string;
    micUnsupported: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    understandBtn: string;
    parsingBtn: string;
    samplePhrasesLabel: string;
    samplePhrases: string[];
    voiceReadbackOn: string;
    voiceReadbackOff: string;
    speakReplyBtn: string;
    geminiConnectedLabel: string;
    geminiDisconnectedLabel: string;
    simulatedFallbackBadge: string;
    useSimulatedFallbackBtn: string;
    confirmParsedTitle: string;
    addParsedToCartBtn: string;
    discardParsedBtn: string;
    unavailableWarning: string;
    unrecognizedWarning: string;
    menuTitle: string;
    availableLabel: string;
    unavailableLabel: string;
    addBtn: string;
    cartTitle: string;
    emptyCartTitle: string;
    emptyCartDesc: string;
    itemTotalLabel: string;
    totalPayableLabel: string;
    reviewConfirmBtn: string;
    confirmOrderHeading: string;
    confirmOrderPrompt: string;
    nameLabel: string;
    phoneLabel: string;
    addressLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    fillDemoCustomer: string;
    backToCartBtn: string;
    placeOrderBtn: string;
    orderSuccessTitle: string;
    orderSuccessSubtitle: string;
    viewOwnerDashboardBtn: string;
    newOrderBtn: string;
    prepTimeUnit: string;
  };
  ownerPage: {
    title: string;
    subtitle: string;
    resetDemoBtn: string;
    exportCsvBtn: string;
    kpiTotalOrders: string;
    kpiPending: string;
    kpiInKitchen: string;
    kpiRevenue: string;
    ordersTitle: string;
    searchPlaceholder: string;
    dateFilterLabel: string;
    clearFiltersBtn: string;
    allFilter: string;
    emptyOrdersTitle: string;
    emptyOrdersDesc: string;
    demoOrderTag: string;
    liveOrderTag: string;
    transcriptPrefix: string;
    customerNotePrefix: string;
    menuManagerTitle: string;
    menuManagerSubtitle: string;
    markAvailable: string;
    markUnavailable: string;
    actions: Record<'Accept' | 'Reject' | 'Preparing' | 'Ready' | 'Completed', string>;
    statuses: Record<OrderStatus, string>;
  };
  notifications: {
    bellLabel: string;
    panelTitle: string;
    markAllRead: string;
    markRead: string;
    readLabel: string;
    emptyTitle: string;
    emptyDesc: string;
    soundOn: string;
    soundMuted: string;
    enableBrowserAlerts: string;
    alertsEnabled: string;
    alertsBlocked: string;
    alertsUnsupported: string;
    browserLimitationNote: string;
    newOrderBadge: string;
    markViewedBtn: string;
    viewDashboardBtn: string;
    dismissBtn: string;
  };
  receipt: {
    openBtn: string;
    title: string;
    printNowBtn: string;
    closeBtn: string;
    orderIdLabel: string;
    dateLabel: string;
    statusLabel: string;
    languageLabel: string;
    customerLabel: string;
    phoneLabel: string;
    addressLabel: string;
    itemCol: string;
    qtyCol: string;
    rateCol: string;
    amountCol: string;
    subtotalLabel: string;
    totalPayableLabel: string;
    thankYouNote: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    range7d: string;
    range14d: string;
    barView: string;
    areaView: string;
    bestDayLabel: string;
    avgDailyLabel: string;
    activeDaysLabel: string;
    periodTotalLabel: string;
    ordersLabel: string;
    topDishLabel: string;
    noOrdersDay: string;
    footnote: string;
  };
  aiInsights: {
    title: string;
    subtitle: string;
    generateBtn: string;
    refreshBtn: string;
    analyzingBtn: string;
    readAloudBtn: string;
    stopReadingBtn: string;
    useSimulatedBtn: string;
    simulatedBadge: string;
    geminiBadge: string;
    emptyTitle: string;
    emptyDesc: string;
    forecastLabel: string;
    recommendationsLabel: string;
    busiestHourLabel: string;
    topSellingDishLabel: string;
    revenueGrowthLabel: string;
  };
  salesAnalytics: {
    title: string;
    subtitle: string;
    avgLineLabel: string;
    aovLabel: string;
    dishesSoldLabel: string;
    completionRateLabel: string;
    periodRevenueLabel: string;
    dishChartTitle: string;
    dishChartSubtitle: string;
    channelMixTitle: string;
    channelMixSubtitle: string;
    unitsLabel: string;
    revenueShareLabel: string;
    noSalesYet: string;
  };
  sentiment: {
    title: string;
    subtitle: string;
    scanBtn: string;
    scanningBtn: string;
    scoreLabel: string;
    positiveLabel: string;
    neutralLabel: string;
    negativeLabel: string;
    themesTitle: string;
    notesTitle: string;
    geminiBadge: string;
    fallbackBadge: string;
    moodLabels: Record<'Positive' | 'Mixed' | 'Needs Attention', string>;
    emptyNotes: string;
  };
  feedback: {
    title: string;
    subtitle: string;
    ratingLabel: string;
    nameLabel: string;
    orderIdLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    submitBtn: string;
    thankYouTitle: string;
    recentTitle: string;
    tags: string[];
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'VOICE VYAPARI',
    tagline: 'Your Business Speaks, AI Listens.',
    nav: {
      home: 'Home',
      order: 'Order Food',
      owner: 'Owner Dashboard',
    },
    home: {
      kicker: 'Multilingual Voice Assistant · Indian Cloud Kitchens',
      heroDescription:
        'Accept customer food orders by voice or text in Telugu, Hindi, and English with live kitchen notifications, analytics, sentiment tracking, and printable receipts.',
      primaryCta: 'Start Voice Food Order',
      secondaryCta: 'Owner Dashboard',
      capabilitiesTitle: 'Voice-first kitchen operations in three languages',
      capabilities: [
        {
          title: 'Multilingual Voice Ordering',
          detail: 'Accept Cloud Kitchen orders by voice or text in Telugu, Hindi, and English with Gemini AI parsing.',
        },
        {
          title: 'Live Kitchen Notifications',
          detail: 'Instant sound alerts, browser notifications, unread bell counts, and order status updates.',
        },
        {
          title: 'Verified Menu Pricing',
          detail: 'AI never invents prices. Every food bill is calculated strictly from stored menu rates.',
        },
        {
          title: 'Analytics & Print Receipts',
          detail: 'Track daily revenue, customer sentiment, CSV exports, and print-friendly order receipts.',
        },
      ],
      menuPreviewTitle: 'Cloud Kitchen Menu',
      menuPreviewSubtitle: 'Freshly prepared dishes with transparent fixed pricing.',
      orderNow: 'Order Now',
      footerNote:
        'Voice Vyapari · Multilingual Cloud Kitchen Assistant · Browser Speech API & server-side Gemini integration.',
    },
    orderPage: {
      title: 'Customer Voice & Menu Ordering',
      subtitle: 'Speak or type your order in Telugu, Hindi, or English. Review and confirm before sending to the kitchen.',
      voiceAssistantTitle: 'Voice & Text Order Assistant',
      speakHint: 'Tap the microphone and speak naturally, or type your order below.',
      startMic: 'Tap to Speak',
      stopMic: 'Stop Listening',
      listening: 'Listening… Speak your order now',
      micUnsupported: 'Browser speech recognition is unavailable here. Use the text box or sample phrases below.',
      transcriptLabel: 'Voice Transcript / Order Text',
      transcriptPlaceholder: 'Example: Two Chicken Biryani and three Idli',
      understandBtn: 'Understand Order',
      parsingBtn: 'Understanding…',
      samplePhrasesLabel: 'Try a sample phrase:',
      samplePhrases: [
        '2 Chicken Biryani and 3 Idli',
        '1 Veg Biryani and 2 Paneer Curry',
        '1 Paneer Curry and 4 Idli',
      ],
      voiceReadbackOn: 'Voice Reply On',
      voiceReadbackOff: 'Voice Reply Off',
      speakReplyBtn: 'Read Aloud',
      geminiConnectedLabel: 'Gemini AI Connected (Server)',
      geminiDisconnectedLabel: 'Gemini AI Not Connected',
      simulatedFallbackBadge: 'Simulated Local Parser (Fallback)',
      useSimulatedFallbackBtn: 'Parse with Simulated Local Fallback',
      confirmParsedTitle: 'Please confirm items identified from your request',
      addParsedToCartBtn: 'Confirm & Add to Cart',
      discardParsedBtn: 'Clear',
      unavailableWarning: 'Currently marked unavailable by kitchen:',
      unrecognizedWarning: 'Not on current menu:',
      menuTitle: 'Kitchen Menu',
      availableLabel: 'Available',
      unavailableLabel: 'Unavailable',
      addBtn: 'Add',
      cartTitle: 'Your Order Cart',
      emptyCartTitle: 'Your cart is empty',
      emptyCartDesc: 'Speak an order above or tap Add on any available dish from the menu.',
      itemTotalLabel: 'Items Total',
      totalPayableLabel: 'Total Payable',
      reviewConfirmBtn: 'Review & Confirm Order',
      confirmOrderHeading: 'Confirm Your Order',
      confirmOrderPrompt: 'Please verify your dishes, total amount, and contact details before placing the order.',
      nameLabel: 'Customer Name',
      phoneLabel: 'Phone Number',
      addressLabel: 'Delivery Address / Table Note',
      noteLabel: 'Order Note / Feedback (Optional)',
      notePlaceholder: 'e.g., Less spicy, pack raita separately, or food feedback',
      fillDemoCustomer: 'Fill Sample Customer',
      backToCartBtn: 'Back',
      placeOrderBtn: 'Confirm & Place Order',
      orderSuccessTitle: 'Order Confirmed & Sent to Kitchen',
      orderSuccessSubtitle: 'Your order is saved and visible on the Owner Dashboard.',
      viewOwnerDashboardBtn: 'View on Owner Dashboard',
      newOrderBtn: 'Start New Order',
      prepTimeUnit: 'mins',
    },
    ownerPage: {
      title: 'Owner Kitchen Dashboard',
      subtitle: 'Manage incoming voice & menu orders, print receipts, and control dish availability.',
      resetDemoBtn: 'Reset Demo Orders',
      exportCsvBtn: 'Export to CSV',
      kpiTotalOrders: 'Total Orders',
      kpiPending: 'Pending Action',
      kpiInKitchen: 'In Kitchen',
      kpiRevenue: 'Confirmed Revenue',
      ordersTitle: 'Live Orders Queue',
      searchPlaceholder: 'Search customer name, order ID, or date (e.g. Nov 29)…',
      dateFilterLabel: 'Filter by date',
      clearFiltersBtn: 'Clear',
      allFilter: 'All',
      emptyOrdersTitle: 'No matching orders',
      emptyOrdersDesc: 'Place an order from the Customer Ordering page or reset sample demo orders.',
      demoOrderTag: 'Sample Demo Order',
      liveOrderTag: 'Customer Order',
      transcriptPrefix: 'Customer Input',
      customerNotePrefix: 'Order Note / Feedback',
      menuManagerTitle: 'Menu Availability',
      menuManagerSubtitle: 'Toggle items off to immediately block ordering.',
      markAvailable: 'Mark Available',
      markUnavailable: 'Mark Unavailable',
      actions: {
        Accept: 'Accept',
        Reject: 'Reject',
        Preparing: 'Preparing',
        Ready: 'Ready',
        Completed: 'Completed',
      },
      statuses: {
        Pending: 'Pending',
        Accepted: 'Accepted',
        Preparing: 'Preparing',
        Ready: 'Ready',
        Completed: 'Completed',
        Rejected: 'Rejected',
      },
    },
    notifications: {
      bellLabel: 'Notifications',
      panelTitle: 'Order Notifications',
      markAllRead: 'Mark all as read',
      markRead: 'Mark as read',
      readLabel: 'Read',
      emptyTitle: 'No order notifications yet',
      emptyDesc: 'Confirmed customer orders will appear here with instant alerts.',
      soundOn: 'Sound On',
      soundMuted: 'Muted',
      enableBrowserAlerts: 'Enable Browser Alerts',
      alertsEnabled: 'Browser Alerts On',
      alertsBlocked: 'Alerts Blocked',
      alertsUnsupported: 'Alerts Unsupported',
      browserLimitationNote:
        'Sound and browser notifications trigger while Voice Vyapari is open in a browser tab. When the app is closed, notifications are not pushed, but confirmed orders and alert history remain saved locally.',
      newOrderBadge: 'New Unviewed Order',
      markViewedBtn: 'Mark Viewed',
      viewDashboardBtn: 'Open Owner Dashboard',
      dismissBtn: 'Dismiss',
    },
    receipt: {
      openBtn: 'Print Receipt',
      title: 'Kitchen Order Receipt',
      printNowBtn: 'Print Receipt',
      closeBtn: 'Close',
      orderIdLabel: 'Order ID',
      dateLabel: 'Date & Time',
      statusLabel: 'Order Status',
      languageLabel: 'Order Language',
      customerLabel: 'Customer',
      phoneLabel: 'Phone',
      addressLabel: 'Delivery Address',
      itemCol: 'Item',
      qtyCol: 'Qty',
      rateCol: 'Rate',
      amountCol: 'Amount',
      subtotalLabel: 'Items Subtotal',
      totalPayableLabel: 'Total Payable',
      thankYouNote: 'Thank you for ordering with Voice Vyapari Cloud Kitchen.',
    },
    analytics: {
      title: 'Daily Revenue Analytics',
      subtitle: 'Total daily revenue aggregated directly from Voice Vyapari order history.',
      range7d: '7 Days',
      range14d: '14 Days',
      barView: 'Bar',
      areaView: 'Trend',
      bestDayLabel: 'Best Day',
      avgDailyLabel: 'Daily Avg',
      activeDaysLabel: 'Active Days',
      periodTotalLabel: 'Period Revenue',
      ordersLabel: 'orders',
      topDishLabel: 'Top Dish',
      noOrdersDay: 'No confirmed orders',
      footnote: 'Calculated from live confirmed orders and local demo history; excludes Rejected orders.',
    },
    aiInsights: {
      title: 'Business Insights',
      subtitle: 'Automated Busiest Hour, Top Selling Dish, and Revenue Growth summaries powered by Gemini.',
      generateBtn: 'Generate Business Insights',
      refreshBtn: 'Refresh Insights',
      analyzingBtn: 'Processing Order Trends…',
      readAloudBtn: 'Read Brief Aloud',
      stopReadingBtn: 'Stop Reading',
      useSimulatedBtn: 'View Local Fallback Insights (Simulated)',
      simulatedBadge: 'Local Fallback (Gemini Not Connected)',
      geminiBadge: 'Gemini AI Processed',
      emptyTitle: 'Ready to process your order trends',
      emptyDesc: 'Generating Business Insights from your Voice Vyapari order history.',
      forecastLabel: 'Kitchen Demand Forecast',
      recommendationsLabel: 'Recommended Actions',
      busiestHourLabel: 'Busiest Hour',
      topSellingDishLabel: 'Top Selling Dish',
      revenueGrowthLabel: 'Revenue Growth Rate',
    },
    salesAnalytics: {
      title: 'Sales Performance Analytics',
      subtitle: 'Dish revenue mix, average order value, voice language demand, and order fulfillment.',
      avgLineLabel: 'Daily Avg',
      aovLabel: 'Avg Order Value',
      dishesSoldLabel: 'Dishes Sold',
      completionRateLabel: 'Completion Rate',
      periodRevenueLabel: '14-Day Revenue',
      dishChartTitle: 'Revenue by Menu Dish',
      dishChartSubtitle: 'Cumulative revenue and portions sold per dish across confirmed orders.',
      channelMixTitle: 'Customer Voice & Order Mix',
      channelMixSubtitle: 'Orders grouped by language preference and fulfillment status.',
      unitsLabel: 'sold',
      revenueShareLabel: 'share',
      noSalesYet: 'No dish sales recorded yet.',
    },
    sentiment: {
      title: 'Customer Sentiment',
      subtitle: 'Gemini AI scans recent order notes & feedback in Telugu, Hindi, and English to track satisfaction trends.',
      scanBtn: 'Rescan Sentiment',
      scanningBtn: 'Scanning Notes…',
      scoreLabel: 'Satisfaction Score',
      positiveLabel: 'Positive',
      neutralLabel: 'Neutral',
      negativeLabel: 'Needs Attention',
      themesTitle: 'Top Feedback Themes',
      notesTitle: 'Recent Scanned Notes & Feedback',
      geminiBadge: 'Gemini Sentiment AI',
      fallbackBadge: 'Local Fallback (Gemini Not Connected)',
      moodLabels: {
        Positive: 'Positive Trend',
        Mixed: 'Mixed Feedback',
        'Needs Attention': 'Needs Attention',
      },
      emptyNotes: 'No customer order notes or transcripts found yet.',
    },
    feedback: {
      title: 'Customer Feedback & Reviews',
      subtitle: 'Rate your Voice Vyapari experience in English, Telugu, or Hindi — sent straight to the Owner Dashboard Sentiment Analyzer.',
      ratingLabel: 'Your Rating',
      nameLabel: 'Your Name (Optional)',
      orderIdLabel: 'Order ID (Optional)',
      commentLabel: 'Share Your Feedback',
      commentPlaceholder: 'Tell us how the food, spice level, packaging, or delivery speed was…',
      submitBtn: 'Submit Feedback',
      thankYouTitle: 'Thank you! Your feedback has been saved and sent to the Owner Dashboard.',
      recentTitle: 'Recent Customer Reviews',
      tags: ['Tasty Food', 'Hot & Fresh', 'Fast Delivery', 'Good Packaging', 'Needs Less Spice'],
    },
  },
  te: {
    brandName: 'VOICE VYAPARI',
    tagline: 'Your Business Speaks, AI Listens.',
    nav: {
      home: 'హోమ్',
      order: 'ఆర్డర్ చేయండి',
      owner: 'ఓనర్ డ్యాష్‌బోర్డ్',
    },
    home: {
      kicker: 'బహుభాషా వాయిస్ అసిస్టెంట్ · ఇండియన్ క్లౌడ్ కిచెన్',
      heroDescription:
        'తెలుగు, హిందీ మరియు ఇంగ్లీష్‌లో వాయిస్ లేదా టెక్స్ట్ ద్వారా కస్టమర్ ఫుడ్ ఆర్డర్లను స్వీకరించండి — తక్షణ కిచెన్ అలర్ట్‌లు, విశ్లేషణ మరియు ప్రింట్ రసీదులతో.',
      primaryCta: 'వాయిస్ ఫుడ్ ఆర్డర్',
      secondaryCta: 'ఓనర్ డ్యాష్‌బోర్డ్',
      capabilitiesTitle: 'మూడు భాషల్లో స్మార్ట్ క్లౌడ్ కిచెన్ నిర్వహణ',
      capabilities: [
        {
          title: 'బహుభాషా వాయిస్ ఆర్డరింగ్',
          detail: 'తెలుగు, హిందీ, ఇంగ్లీష్‌లో వాయిస్ లేదా టెక్స్ట్ ద్వారా ఆహార ఆర్డర్లు తీసుకోండి.',
        },
        {
          title: 'లైవ్ కిచెన్ నోటిఫికేషన్లు',
          detail: 'కొత్త ఆర్డర్ వచ్చిన వెంటనే సౌండ్ అలర్ట్, బ్రౌజర్ నోటిఫికేషన్ మరియు స్టేటస్ అప్‌డేట్‌లు.',
        },
        {
          title: 'నిర్ణీత మెనూ ధరలు',
          detail: 'AI ధరలను ఊహించదు. అన్ని బిల్లులు అధికారిక మెనూ ధరలతోనే లెక్కించబడతాయి.',
        },
        {
          title: 'అనలిటిక్స్ & ప్రింట్ రసీదులు',
          detail: 'రోజువారీ ఆదాయం, కస్టమర్ సెంటిమెంట్, CSV ఎగుమతి మరియు ప్రింట్-ఫ్రెండ్లీ రసీదులు.',
        },
      ],
      menuPreviewTitle: 'క్లౌడ్ కిచెన్ మెనూ',
      menuPreviewSubtitle: 'తాజా రుచులు మరియు పారదర్శక ధరలు.',
      orderNow: 'ఆర్డర్ చేయండి',
      footerNote:
        'Voice Vyapari · బ్రౌజర్ వాయిస్ API మరియు సర్వర్ Gemini AI ఆధారితం.',
    },
    orderPage: {
      title: 'కస్టమర్ వాయిస్ & మెనూ ఆర్డరింగ్',
      subtitle: 'తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో మాట్లాడి లేదా టైప్ చేసి మీ ఆర్డర్ ఇవ్వండి.',
      voiceAssistantTitle: 'వాయిస్ & టెక్స్ట్ ఆర్డర్ అసిస్టెంట్',
      speakHint: 'మైక్రోఫోన్ బటన్ నొక్కి మాట్లాడండి లేదా క్రింద టైప్ చేయండి.',
      startMic: 'మాట్లాడటానికి నొక్కండి',
      stopMic: 'ఆపండి',
      listening: 'వింటోంది… మీ ఆర్డర్ చెప్పండి',
      micUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ సపోర్ట్ లేదు. దయచేసి క్రింద టైప్ చేయండి.',
      transcriptLabel: 'వాయిస్ ట్రాన్స్‌క్రిప్ట్ / ఆర్డర్ టెక్స్ట్',
      transcriptPlaceholder: 'ఉదాహరణ: రెండు చికెన్ బిర్యానీ మరియు మూడు ఇడ్లీ',
      understandBtn: 'ఆర్డర్ గుర్తించండి',
      parsingBtn: 'గుర్తిస్తోంది…',
      samplePhrasesLabel: 'నమూనా వాక్యాలను ప్రయత్నించండి:',
      samplePhrases: [
        'రెండు చికెన్ బిర్యానీ మరియు మూడు ఇడ్లీ',
        'ఒక వెజ్ బిర్యానీ రెండు పనీర్ కర్రీ',
        'నాలుగు ఇడ్లీ ఒక పనీర్ కర్రీ',
      ],
      voiceReadbackOn: 'వాయిస్ జవాబు ఆన్',
      voiceReadbackOff: 'వాయిస్ జవాబు ఆఫ్',
      speakReplyBtn: 'వినండి',
      geminiConnectedLabel: 'Gemini AI కనెక్ట్ అయింది (సర్వర్)',
      geminiDisconnectedLabel: 'Gemini AI కనెక్ట్ కాలేదు',
      simulatedFallbackBadge: 'సిమ్యులేటెడ్ లోకల్ పార్సర్ (ఫాల్‌బ్యాక్)',
      useSimulatedFallbackBtn: 'లోకల్ ఫాల్‌బ్యాక్‌తో గుర్తించండి',
      confirmParsedTitle: 'మీ ఆర్డర్‌ను దయచేసి నిర్ధారించండి',
      addParsedToCartBtn: 'నిర్ధారించి కార్ట్‌లో చేర్చండి',
      discardParsedBtn: 'తొలగించండి',
      unavailableWarning: 'ప్రస్తుతం కిచెన్‌లో అందుబాటులో లేవు:',
      unrecognizedWarning: 'మెనూలో లేనివి:',
      menuTitle: 'కిచెన్ మెనూ',
      availableLabel: 'అందుబాటులో ఉంది',
      unavailableLabel: 'అందుబాటులో లేదు',
      addBtn: 'చేర్చు',
      cartTitle: 'మీ ఆర్డర్ కార్ట్',
      emptyCartTitle: 'మీ కార్ట్ ఖాళీగా ఉంది',
      emptyCartDesc: 'పై వాయిస్ అసిస్టెంట్ ద్వారా మాట్లాడండి లేదా మెనూ నుండి ఎంచుకోండి.',
      itemTotalLabel: 'వంటకాల మొత్తం',
      totalPayableLabel: 'చెల్లించవలసిన మొత్తం',
      reviewConfirmBtn: 'ఆర్డర్ సమీక్షించి నిర్ధారించండి',
      confirmOrderHeading: 'మీ ఆర్డర్‌ను నిర్ధారించండి',
      confirmOrderPrompt: 'ఆర్డర్ సేవ్ చేయడానికి ముందు మీ వంటకాలు, మొత్తం మరియు వివరాలను తనిఖీ చేయండి.',
      nameLabel: 'కస్టమర్ పేరు',
      phoneLabel: 'ఫోన్ నంబర్',
      addressLabel: 'డెలివరీ చిరునామా',
      noteLabel: 'ఆర్డర్ నోట్ / ఫీడ్‌బ్యాక్ (ఐచ్ఛికం)',
      notePlaceholder: 'ఉదా: తక్కువ కారం, వేడిగా పంపండి లేదా రుచి గురించి అభిప్రాయం',
      fillDemoCustomer: 'నమూనా వివరాలు నింపండి',
      backToCartBtn: 'వెనక్కి',
      placeOrderBtn: 'నిర్ధారించి ఆర్డర్ చేయండి',
      orderSuccessTitle: 'ఆర్డర్ నిర్ధారించబడింది!',
      orderSuccessSubtitle: 'మీ ఆర్డర్ కిచెన్ ఓనర్ డ్యాష్‌బోర్డ్‌కు పంపబడింది.',
      viewOwnerDashboardBtn: 'ఓనర్ డ్యాష్‌బోర్డ్ చూడండి',
      newOrderBtn: 'కొత్త ఆర్డర్ చేయండి',
      prepTimeUnit: 'నిమి.',
    },
    ownerPage: {
      title: 'ఓనర్ కిచెన్ డ్యాష్‌బోర్డ్',
      subtitle: 'వచ్చిన ఆర్డర్లను నిర్వహించండి, రసీదు ప్రింట్ చేయండి మరియు మెనూ లభ్యతను మార్చండి.',
      resetDemoBtn: 'డెమో ఆర్డర్లు రీసెట్',
      exportCsvBtn: 'CSV ఎగుమతి',
      kpiTotalOrders: 'మొత్తం ఆర్డర్లు',
      kpiPending: 'పెండింగ్ ఆర్డర్లు',
      kpiInKitchen: 'కిచెన్‌లో ఉన్నవి',
      kpiRevenue: 'మొత్తం ఆదాయం',
      ordersTitle: 'లైవ్ ఆర్డర్ల జాబితా',
      searchPlaceholder: 'కస్టమర్ పేరు, ఆర్డర్ ID లేదా తేదీ వెతకండి…',
      dateFilterLabel: 'తేదీ ద్వారా ఫిల్టర్',
      clearFiltersBtn: 'క్లియర్',
      allFilter: 'అన్నీ',
      emptyOrdersTitle: 'ఆర్డర్లు లేవు',
      emptyOrdersDesc: 'కస్టమర్ పేజీ నుండి కొత్త ఆర్డర్ ఇవ్వండి లేదా డెమో డేటా రీసెట్ చేయండి.',
      demoOrderTag: 'నమూనా డెమో ఆర్డర్',
      liveOrderTag: 'కస్టమర్ ఆర్డర్',
      transcriptPrefix: 'కస్టమర్ మాటలు',
      customerNotePrefix: 'ఆర్డర్ నోట్ / ఫీడ్‌బ్యాక్',
      menuManagerTitle: 'మెనూ లభ్యత',
      menuManagerSubtitle: 'అందుబాటులో లేని వంటకాలను ఆఫ్ చేయండి.',
      markAvailable: 'అందుబాటులో ఉంచు',
      markUnavailable: 'అందుబాటులో లేదు',
      actions: {
        Accept: 'ఆమోదించు',
        Reject: 'తిరస్కరించు',
        Preparing: 'తయారవుతోంది',
        Ready: 'సిద్ధం',
        Completed: 'పూర్తయింది',
      },
      statuses: {
        Pending: 'పెండింగ్',
        Accepted: 'ఆమోదించబడింది',
        Preparing: 'తయారవుతోంది',
        Ready: 'సిద్ధంగా ఉంది',
        Completed: 'పూర్తయింది',
        Rejected: 'తిరస్కరించబడింది',
      },
    },
    notifications: {
      bellLabel: 'నోటిఫికేషన్లు',
      panelTitle: 'ఆర్డర్ నోటిఫికేషన్లు',
      markAllRead: 'అన్నీ చదివినట్లు గుర్తించు',
      markRead: 'చదివినట్లు గుర్తించు',
      readLabel: 'చదివారు',
      emptyTitle: 'ఇంకా నోటిఫికేషన్లు లేవు',
      emptyDesc: 'కస్టమర్లు కొత్త ఆర్డర్ నిర్ధారించినప్పుడు ఇక్కడ తక్షణ అలర్ట్ కనిపిస్తుంది.',
      soundOn: 'సౌండ్ ఆన్',
      soundMuted: 'మ్యూట్',
      enableBrowserAlerts: 'బ్రౌజర్ అలర్ట్‌లు ఆన్ చేయండి',
      alertsEnabled: 'బ్రౌజర్ అలర్ట్‌లు ఆన్',
      alertsBlocked: 'అలర్ట్‌లు బ్లాక్ అయ్యాయి',
      alertsUnsupported: 'బ్రౌజర్ సపోర్ట్ లేదు',
      browserLimitationNote:
        'యాప్ బ్రౌజర్ ట్యాబ్‌లో తెరిచి ఉన్నప్పుడు మాత్రమే సౌండ్ మరియు బ్రౌజర్ అలర్ట్‌లు వస్తాయి. యాప్ మూసివేసినప్పుడు పుష్ అలర్ట్‌లు రావు, కానీ ఆర్డర్లు మరియు నోటిఫికేషన్లు లోకల్‌గా సేవ్ అయి ఉంటాయి.',
      newOrderBadge: 'కొత్త ఆర్డర్',
      markViewedBtn: 'చూసినట్లు గుర్తించు',
      viewDashboardBtn: 'ఓనర్ డ్యాష్‌బోర్డ్ చూడండి',
      dismissBtn: 'మూసివేయండి',
    },
    receipt: {
      openBtn: 'రసీదు ప్రింట్',
      title: 'కిచెన్ ఆర్డర్ రసీదు',
      printNowBtn: 'ప్రింట్ చేయండి',
      closeBtn: 'మూసివేయండి',
      orderIdLabel: 'ఆర్డర్ ID',
      dateLabel: 'తేదీ & సమయం',
      statusLabel: 'ఆర్డర్ స్థితి',
      languageLabel: 'భాష',
      customerLabel: 'కస్టమర్',
      phoneLabel: 'ఫోన్',
      addressLabel: 'డెలివరీ చిరునామా',
      itemCol: 'వంటకం',
      qtyCol: 'సంఖ్య',
      rateCol: 'ధర',
      amountCol: 'మొత్తం',
      subtotalLabel: 'ఉప మొత్తం',
      totalPayableLabel: 'చెల్లించవలసిన మొత్తం',
      thankYouNote: 'Voice Vyapari క్లౌడ్ కిచెన్‌లో ఆర్డర్ చేసినందుకు ధన్యవాదాలు.',
    },
    analytics: {
      title: 'రోజువారీ ఆదాయ విశ్లేషణ',
      subtitle: 'Voice Vyapari ఆర్డర్ చరిత్ర నుండి మొత్తం రోజువారీ ఆదాయం.',
      range7d: '7 రోజులు',
      range14d: '14 రోజులు',
      barView: 'బార్ చార్ట్',
      areaView: 'ట్రెండ్',
      bestDayLabel: 'అత్యధిక ఆదాయ రోజు',
      avgDailyLabel: 'రోజువారీ సగటు',
      activeDaysLabel: 'ఆర్డర్లు వచ్చిన రోజులు',
      periodTotalLabel: 'మొత్తం ఆదాయం',
      ordersLabel: 'ఆర్డర్లు',
      topDishLabel: 'టాప్ వంటకం',
      noOrdersDay: 'ఆర్డర్లు లేవు',
      footnote: 'లైవ్ మరియు డెమో ఆర్డర్ చరిత్ర నుండి లెక్కించబడింది (తిరస్కరించిన ఆర్డర్లు మినహా).',
    },
    aiInsights: {
      title: 'బిజినెస్ ఇన్‌సైట్స్ (Business Insights)',
      subtitle: 'Gemini AI ద్వారా బిజీయెస్ట్ అవర్, టాప్ సెల్లింగ్ డిష్ మరియు ఆదాయ వృద్ధి రేటు సారాంశాలు.',
      generateBtn: 'ఇన్‌సైట్స్ రూపొందించండి',
      refreshBtn: 'రిఫ్రెష్ చేయండి',
      analyzingBtn: 'ట్రెండ్స్ విశ్లేషిస్తోంది…',
      readAloudBtn: 'వాయిస్‌లో వినండి',
      stopReadingBtn: 'ఆపండి',
      useSimulatedBtn: 'లోకల్ ఫాల్‌బ్యాక్ సారాంశం చూడండి',
      simulatedBadge: 'లోకల్ ఫాల్‌బ్యాక్ (Gemini కనెక్ట్ కాలేదు)',
      geminiBadge: 'Gemini AI విశ్లేషణ',
      emptyTitle: 'ఆర్డర్ ట్రెండ్స్ సిద్ధంగా ఉన్నాయి',
      emptyDesc: 'మీ ఆర్డర్ చరిత్ర నుండి ఆటోమేటెడ్ బిజినెస్ ఇన్‌సైట్స్ రూపొందిస్తోంది.',
      forecastLabel: 'కిచెన్ డిమాండ్ అంచనా',
      recommendationsLabel: 'ముఖ్య సూచనలు',
      busiestHourLabel: 'బిజీయెస్ట్ అవర్',
      topSellingDishLabel: 'టాప్ సెల్లింగ్ డిష్',
      revenueGrowthLabel: 'ఆదాయ వృద్ధి రేటు',
    },
    salesAnalytics: {
      title: 'అమ్మకాల పనితీరు విశ్లేషణ (Sales Analytics)',
      subtitle: 'వంటకాల వారీగా ఆదాయం, సగటు ఆర్డర్ విలువ, భాషా డిమాండ్ మరియు ఆర్డర్ స్థితి.',
      avgLineLabel: 'రోజువారీ సగటు',
      aovLabel: 'సగటు ఆర్డర్ విలువ',
      dishesSoldLabel: 'అమ్మిన వంటకాలు',
      completionRateLabel: 'పూర్తి అయిన శాతం',
      periodRevenueLabel: '14-రోజుల ఆదాయం',
      dishChartTitle: 'వంటకాల వారీగా ఆదాయం',
      dishChartSubtitle: 'నిర్ధారిత ఆర్డర్లలో ప్రతి వంటకం ద్వారా వచ్చిన మొత్తం ఆదాయం.',
      channelMixTitle: 'భాష & ఆర్డర్ స్థితి వివరాలు',
      channelMixSubtitle: 'తెలుగు, హిందీ, ఇంగ్లీష్ ఆర్డర్ల సంఖ్య మరియు ప్రస్తుత స్థితి.',
      unitsLabel: 'అమ్ముడయ్యాయి',
      revenueShareLabel: 'వాటా',
      noSalesYet: 'ఇంకా అమ్మకాలు నమోదు కాలేదు.',
    },
    sentiment: {
      title: 'కస్టమర్ సెంటిమెంట్ (Customer Sentiment)',
      subtitle: 'తెలుగు, హిందీ, ఇంగ్లీష్ ఆర్డర్ నోట్స్ & ఫీడ్‌బ్యాక్‌ను Gemini AI విశ్లేషించి సంతృప్తి స్థాయిని చూపుతుంది.',
      scanBtn: 'మళ్లీ స్కాన్ చేయండి',
      scanningBtn: 'విశ్లేషిస్తోంది…',
      scoreLabel: 'సంతృప్తి స్కోర్',
      positiveLabel: 'సానుకూలం',
      neutralLabel: 'తటస్థం',
      negativeLabel: 'శ్రద్ధ అవసరం',
      themesTitle: 'ప్రధాన అంశాలు',
      notesTitle: 'తాజా ఆర్డర్ నోట్స్ విశ్లేషణ',
      geminiBadge: 'Gemini సెంటిమెంట్ AI',
      fallbackBadge: 'లోకల్ ఫాల్‌బ్యాక్ (Gemini కనెక్ట్ కాలేదు)',
      moodLabels: {
        Positive: 'సానుకూల ధోరణి',
        Mixed: 'మిశ్రమ స్పందన',
        'Needs Attention': 'శ్రద్ధ అవసరం',
      },
      emptyNotes: 'ఇంకా కస్టమర్ నోట్స్ లేవు.',
    },
    feedback: {
      title: 'కస్టమర్ ఫీడ్‌బ్యాక్ & రివ్యూలు',
      subtitle: 'మీ ఆహారం మరియు డెలివరీ అనుభవాన్ని తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో పంచుకోండి — ఇది ఓనర్ సెంటిమెంట్ డ్యాష్‌బోర్డ్‌కు చేరుతుంది.',
      ratingLabel: 'మీ రేటింగ్',
      nameLabel: 'మీ పేరు (ఐచ్ఛికం)',
      orderIdLabel: 'ఆర్డర్ ID (ఐచ్ఛికం)',
      commentLabel: 'మీ అభిప్రాయం రాయండి',
      commentPlaceholder: 'రుచి, వేడి, ప్యాకింగ్ లేదా డెలివరీ సమయం గురించి మీ అభిప్రాయం…',
      submitBtn: 'ఫీడ్‌బ్యాక్ పంపండి',
      thankYouTitle: 'ధన్యవాదాలు! మీ ఫీడ్‌బ్యాక్ ఓనర్ డ్యాష్‌బోర్డ్‌కు పంపబడింది.',
      recentTitle: 'తాజా కస్టమర్ రివ్యూలు',
      tags: ['రుచికరమైన ఆహారం', 'వేడిగా & ఫ్రెష్‌గా', 'వేగవంతమైన డెలివరీ', 'మంచి ప్యాకింగ్', 'కారం తక్కువ కావాలి'],
    },
  },
  hi: {
    brandName: 'VOICE VYAPARI',
    tagline: 'Your Business Speaks, AI Listens.',
    nav: {
      home: 'होम',
      order: 'ऑर्डर करें',
      owner: 'ओनर डैशबोर्ड',
    },
    home: {
      kicker: 'बहुभाषी वॉइस असिस्टेंट · भारतीय क्लाउड किचन',
      heroDescription:
        'हिंदी, तेलुगु और अंग्रेज़ी में बोलकर या लिखकर ग्राहकों के फूड ऑर्डर लें — तुरंत किचन अलर्ट, बिक्री विश्लेषण, सेंटीमेंट ट्रैकिंग और प्रिंट रसीद के साथ।',
      primaryCta: 'वॉइस फूड ऑर्डर शुरू करें',
      secondaryCta: 'ओनर डैशबोर्ड',
      capabilitiesTitle: 'तीन भाषाओं में स्मार्ट क्लाउड किचन संचालन',
      capabilities: [
        {
          title: 'बहुभाषी वॉइस ऑर्डरिंग',
          detail: 'हिंदी, तेलुगु और अंग्रेज़ी में बोलकर या लिखकर क्लाउड किचन ऑर्डर लें।',
        },
        {
          title: 'लाइव किचन नोटिफिकेशन',
          detail: 'नया ऑर्डर आते ही साउंड अलर्ट, ब्राउज़र नोटिफिकेशन और स्टेटस अपडेट पाएं।',
        },
        {
          title: 'सही मेनू कीमतें',
          detail: 'AI कभी कीमत नहीं गढ़ता। हर बिल हमेशा मेनू की असली दरों से बनता है।',
        },
        {
          title: 'विश्लेषण और प्रिंट रसीदें',
          detail: 'दैनिक आय चार्ट, कस्टमर सेंटीमेंट, CSV एक्सपोर्ट और प्रिंट-फ्रेंडली रसीदें।',
        },
      ],
      menuPreviewTitle: 'क्लाउड किचन मेनू',
      menuPreviewSubtitle: 'ताज़ा स्वाद और पारदर्शी तय कीमतें।',
      orderNow: 'अभी ऑर्डर करें',
      footerNote:
        'Voice Vyapari · ब्राउज़र स्पीच API और सर्वर-साइड Gemini AI द्वारा संचालित।',
    },
    orderPage: {
      title: 'ग्राहक वॉइस और मेनू ऑर्डरिंग',
      subtitle: 'हिंदी, तेलुगु या अंग्रेज़ी में बोलकर या लिखकर ऑर्डर दें और भेजने से पहले कन्फर्म करें।',
      voiceAssistantTitle: 'वॉइस और टेक्स्ट ऑर्डर असिस्टेंट',
      speakHint: 'माइक बटन दबाकर बोलें, या नीचे अपना ऑर्डर लिखें।',
      startMic: 'बोलने के लिए दबाएं',
      stopMic: 'सुनना रोकें',
      listening: 'सुन रहा है… अपना ऑर्डर बोलें',
      micUnsupported: 'इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है। कृपया नीचे टेक्स्ट लिखें।',
      transcriptLabel: 'वॉइस ट्रांसक्रिप्ट / ऑर्डर टेक्स्ट',
      transcriptPlaceholder: 'उदाहरण: दो चिकन बिरयानी और तीन इडली',
      understandBtn: 'ऑर्डर समझें',
      parsingBtn: 'समझ रहा है…',
      samplePhrasesLabel: 'उदाहरण वाक्य आज़माएं:',
      samplePhrases: [
        'दो चिकन बिरयानी और तीन इडली',
        'एक वेज बिरयानी और दो पनीर करी',
        'एक पनीर करी और चार इडली',
      ],
      voiceReadbackOn: 'वॉइस जवाब चालू',
      voiceReadbackOff: 'वॉइस जवाब बंद',
      speakReplyBtn: 'सुनें',
      geminiConnectedLabel: 'Gemini AI जुड़ा हुआ है (सर्वर)',
      geminiDisconnectedLabel: 'Gemini AI जुड़ा नहीं है',
      simulatedFallbackBadge: 'सिम्युलेटेड लोकल पार्सर (फ़ॉलबैक)',
      useSimulatedFallbackBtn: 'लोकल फ़ॉलबैक से ऑर्डर समझें',
      confirmParsedTitle: 'कृपया अपने ऑर्डर की पुष्टि करें',
      addParsedToCartBtn: 'पुष्टि करें और कार्ट में जोड़ें',
      discardParsedBtn: 'साफ़ करें',
      unavailableWarning: 'अभी किचन में उपलब्ध नहीं है:',
      unrecognizedWarning: 'मेनू में नहीं मिला:',
      menuTitle: 'किचन मेनू',
      availableLabel: 'उपलब्ध',
      unavailableLabel: 'उपलब्ध नहीं',
      addBtn: 'जोड़ें',
      cartTitle: 'आपका ऑर्डर कार्ट',
      emptyCartTitle: 'आपका कार्ट खाली है',
      emptyCartDesc: 'ऊपर बोलकर ऑर्डर दें या मेनू से कोई उपलब्ध डिश जोड़ें।',
      itemTotalLabel: 'कुल डिश राशि',
      totalPayableLabel: 'कुल देय राशि',
      reviewConfirmBtn: 'ऑर्डर जांचें और कन्फर्म करें',
      confirmOrderHeading: 'अपने ऑर्डर की पुष्टि करें',
      confirmOrderPrompt: 'ऑर्डर सेव करने से पहले कृपया अपनी डिश, कुल राशि और संपर्क विवरण जांच लें।',
      nameLabel: 'ग्राहक का नाम',
      phoneLabel: 'फ़ोन नंबर',
      addressLabel: 'डिलीवरी पता',
      noteLabel: 'ऑर्डर नोट / फ़ीडबैक (वैकल्पिक)',
      notePlaceholder: 'उदा: कम तीखा रखें, या खाने व पैकिंग पर फ़ीडबैक',
      fillDemoCustomer: 'सैंपल विवरण भरें',
      backToCartBtn: 'वापस',
      placeOrderBtn: 'कन्फर्म करें और ऑर्डर भेजें',
      orderSuccessTitle: 'ऑर्डर कन्फर्म हो गया!',
      orderSuccessSubtitle: 'आपका ऑर्डर सेव हो गया है और ओनर डैशबोर्ड पर दिख रहा है।',
      viewOwnerDashboardBtn: 'ओनर डैशबोर्ड देखें',
      newOrderBtn: 'नया ऑर्डर करें',
      prepTimeUnit: 'मिनट',
    },
    ownerPage: {
      title: 'ओनर किचन डैशबोर्ड',
      subtitle: 'ग्राहकों के ऑर्डर देखें, रसीद प्रिंट करें और मेनू उपलब्धता बदलें।',
      resetDemoBtn: 'डेमो ऑर्डर रीसेट करें',
      exportCsvBtn: 'CSV एक्सपोर्ट करें',
      kpiTotalOrders: 'कुल ऑर्डर',
      kpiPending: 'पेंडिंग ऑर्डर',
      kpiInKitchen: 'किचन में तैयार हो रहे',
      kpiRevenue: 'कुल कमाई',
      ordersTitle: 'लाइव ऑर्डर सूची',
      searchPlaceholder: 'ग्राहक का नाम, ऑर्डर ID या तारीख खोजें…',
      dateFilterLabel: 'तारीख़ से फ़िल्टर करें',
      clearFiltersBtn: 'साफ़ करें',
      allFilter: 'सभी',
      emptyOrdersTitle: 'कोई ऑर्डर नहीं मिला',
      emptyOrdersDesc: 'कस्टमर पेज से नया ऑर्डर दें या डेमो ऑर्डर रीसेट करें।',
      demoOrderTag: 'सैंपल डेमो ऑर्डर',
      liveOrderTag: 'ग्राहक ऑर्डर',
      transcriptPrefix: 'ग्राहक अनुरोध',
      customerNotePrefix: 'ऑर्डर नोट / फ़ीडबैक',
      menuManagerTitle: 'मेनू उपलब्धता',
      menuManagerSubtitle: 'अनुपलब्ध डिश को तुरंत बंद करें।',
      markAvailable: 'उपलब्ध करें',
      markUnavailable: 'अनुपलब्ध करें',
      actions: {
        Accept: 'स्वीकारें',
        Reject: 'अस्वीकारें',
        Preparing: 'तैयारी शुरू',
        Ready: 'तैयार है',
        Completed: 'पूर्ण हुआ',
      },
      statuses: {
        Pending: 'पेंडिंग',
        Accepted: 'स्वीकृत',
        Preparing: 'बन रहा है',
        Ready: 'तैयार',
        Completed: 'पूर्ण',
        Rejected: 'अस्वीकृत',
      },
    },
    notifications: {
      bellLabel: 'सूचनाएं',
      panelTitle: 'ऑर्डर सूचनाएं',
      markAllRead: 'सभी को पढ़ा हुआ मानें',
      markRead: 'पढ़ा हुआ मानें',
      readLabel: 'पढ़ा गया',
      emptyTitle: 'अभी कोई ऑर्डर सूचना नहीं है',
      emptyDesc: 'ग्राहक द्वारा नया ऑर्डर कन्फर्म करने पर तुरंत सूचना यहाँ दिखेगी।',
      soundOn: 'साउंड चालू',
      soundMuted: 'म्यूट',
      enableBrowserAlerts: 'ब्राउज़र अलर्ट चालू करें',
      alertsEnabled: 'ब्राउज़र अलर्ट चालू',
      alertsBlocked: 'अलर्ट ब्लॉक हैं',
      alertsUnsupported: 'अलर्ट समर्थित नहीं',
      browserLimitationNote:
        'साउंड और ब्राउज़र नोटिफिकेशन तभी आते हैं जब Voice Vyapari ब्राउज़र टैब में खुला हो। ऐप बंद होने पर पुश नोटिफिकेशन नहीं भेजे जा सकते, लेकिन सभी ऑर्डर और सूचनाएं लोकल स्टोरेज में सुरक्षित रहती हैं।',
      newOrderBadge: 'नया अनदेखा ऑर्डर',
      markViewedBtn: 'देखा हुआ मानें',
      viewDashboardBtn: 'ओनर डैशबोर्ड खोलें',
      dismissBtn: 'बंद करें',
    },
    receipt: {
      openBtn: 'रसीद प्रिंट करें',
      title: 'किचन ऑर्डर रसीद',
      printNowBtn: 'प्रिंट करें',
      closeBtn: 'बंद करें',
      orderIdLabel: 'ऑर्डर ID',
      dateLabel: 'दिनांक और समय',
      statusLabel: 'ऑर्डर स्थिति',
      languageLabel: 'भाषा',
      customerLabel: 'ग्राहक',
      phoneLabel: 'फ़ोन',
      addressLabel: 'डिलीवरी पता',
      itemCol: 'डिश',
      qtyCol: 'मात्रा',
      rateCol: 'दर',
      amountCol: 'राशि',
      subtotalLabel: 'कुल डिश राशि',
      totalPayableLabel: 'कुल देय राशि',
      thankYouNote: 'Voice Vyapari क्लाउड किचन से ऑर्डर करने के लिए धन्यवाद।',
    },
    analytics: {
      title: 'दैनिक आय विश्लेषण (Daily Revenue)',
      subtitle: 'Voice Vyapari ऑर्डर इतिहास से प्राप्त कुल दैनिक राजस्व।',
      range7d: '7 दिन',
      range14d: '14 दिन',
      barView: 'बार चार्ट',
      areaView: 'ट्रेंड',
      bestDayLabel: 'सर्वश्रेष्ठ दिन',
      avgDailyLabel: 'दैनिक औसत',
      activeDaysLabel: 'सक्रिय दिन',
      periodTotalLabel: 'कुल अवधि आय',
      ordersLabel: 'ऑर्डर',
      topDishLabel: 'शीर्ष डिश',
      noOrdersDay: 'कोई ऑर्डर नहीं',
      footnote: 'लाइव और डेमो ऑर्डर इतिहास से गणना की गई (अस्वीकृत ऑर्डर शामिल नहीं)।',
    },
    aiInsights: {
      title: 'बिज़नेस इनसाइट्स (Business Insights)',
      subtitle: 'Gemini AI द्वारा सबसे व्यस्त समय, टॉप डिश और राजस्व वृद्धि दर का स्वचालित सारांश।',
      generateBtn: 'बिज़नेस इनसाइट्स पाएं',
      refreshBtn: 'इनसाइट्स रीफ्रेश करें',
      analyzingBtn: 'ऑर्डर ट्रेंड प्रोसेस हो रहे हैं…',
      readAloudBtn: 'ब्रीफ सुनें',
      stopReadingBtn: 'रोकें',
      useSimulatedBtn: 'लोकल फ़ॉलबैक सारांश देखें',
      simulatedBadge: 'लोकल फ़ॉलबैक (Gemini जुड़ा नहीं है)',
      geminiBadge: 'Gemini AI सारांश',
      emptyTitle: 'ऑर्डर ट्रेंड विश्लेषण के लिए तैयार',
      emptyDesc: 'आपके Voice Vyapari ऑर्डर इतिहास से स्वचालित सारांश तैयार किया जा रहा है।',
      forecastLabel: 'किचन मांग पूर्वानुमान',
      recommendationsLabel: 'सुझाए गए कदम',
      busiestHourLabel: 'सबसे व्यस्त समय',
      topSellingDishLabel: 'टॉप सेलिंग डिश',
      revenueGrowthLabel: 'राजस्व वृद्धि दर',
    },
    salesAnalytics: {
      title: 'बिक्री प्रदर्शन विश्लेषण (Sales Analytics)',
      subtitle: 'डिश के अनुसार राजस्व, औसत ऑर्डर मूल्य, भाषा मांग और ऑर्डर स्थिति।',
      avgLineLabel: 'दैनिक औसत',
      aovLabel: 'औसत ऑर्डर मूल्य',
      dishesSoldLabel: 'बिकी हुई डिश',
      completionRateLabel: 'पूर्णता दर',
      periodRevenueLabel: '14-दिन राजस्व',
      dishChartTitle: 'मेनू डिश के अनुसार राजस्व',
      dishChartSubtitle: 'कन्फर्म ऑर्डर से प्रत्येक डिश की कुल आय और मात्रा।',
      channelMixTitle: 'ग्राहक भाषा और ऑर्डर स्थिति',
      channelMixSubtitle: 'हिंदी, तेलुगु और अंग्रेज़ी ऑर्डर हिस्सेदारी और किचन स्थिति।',
      unitsLabel: 'बिके',
      revenueShareLabel: 'हिस्सा',
      noSalesYet: 'अभी तक कोई बिक्री दर्ज नहीं हुई है।',
    },
    sentiment: {
      title: 'ग्राहक भावना विश्लेषण (Customer Sentiment)',
      subtitle: 'हिंदी, तेलुगु और अंग्रेज़ी ऑर्डर नोट्स व फ़ीडबैक को Gemini AI द्वारा स्कैन कर संतुष्टि ट्रेंड दिखाता है।',
      scanBtn: 'दोबारा स्कैन करें',
      scanningBtn: 'नोट्स स्कैन हो रहे हैं…',
      scoreLabel: 'संतुष्टि स्कोर',
      positiveLabel: 'सकारात्मक',
      neutralLabel: 'तटस्थ',
      negativeLabel: 'सुधार आवश्यक',
      themesTitle: 'मुख्य फ़ीडबैक विषय',
      notesTitle: 'ताज़ा स्कैन किए गए ऑर्डर नोट्स',
      geminiBadge: 'Gemini सेंटीमेंट AI',
      fallbackBadge: 'लोकल फ़ॉलबैक (Gemini जुड़ा नहीं है)',
      moodLabels: {
        Positive: 'सकारात्मक रुझान',
        Mixed: 'मिश्रित प्रतिक्रिया',
        'Needs Attention': 'सुधार आवश्यक',
      },
      emptyNotes: 'अभी तक कोई ऑर्डर नोट्स उपलब्ध नहीं हैं।',
    },
    feedback: {
      title: 'ग्राहक फ़ीडबैक और समीक्षाएं',
      subtitle: 'हिंदी, तेलुगु या अंग्रेज़ी में अपना अनुभव साझा करें — यह सीधे ओनर डैशबोर्ड के सेंटीमेंट विश्लेषण से जुड़ता है।',
      ratingLabel: 'आपकी रेटिंग',
      nameLabel: 'आपका नाम (वैकल्पिक)',
      orderIdLabel: 'ऑर्डर ID (वैकल्पिक)',
      commentLabel: 'अपना फ़ीडबैक लिखें',
      commentPlaceholder: 'भोजन का स्वाद, पैकिंग या डिलीवरी कैसी रही बताएं…',
      submitBtn: 'फ़ीडबैक भेजें',
      thankYouTitle: 'धन्यवाद! आपका फ़ीडबैक ओनर डैशबोर्ड में सहेजा गया है।',
      recentTitle: 'ताज़ा ग्राहक समीक्षाएं',
      tags: ['स्वादिष्ट खाना', 'गरम और ताज़ा', 'तेज़ डिलीवरी', 'अच्छी पैकिंग', 'कम तीखा चाहिए'],
    },
  },
};
