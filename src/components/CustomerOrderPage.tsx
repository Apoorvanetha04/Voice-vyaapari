import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MENU_IMAGE_PATHS } from '../data/menuImages.ts';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CartItem,
  CustomerFeedbackEntry,
  Language,
  MenuItem,
  Order,
  PageView,
  ParseEngineMode,
  ParsedOrderResponse,
} from '../types.ts';
import { parseOrderLocally } from '../utils/localOrderParser.ts';
import { CustomerFeedbackSection } from './CustomerFeedbackSection.tsx';
import { DishImage } from './DishImage.tsx';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

interface CustomerOrderPageProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  menu: MenuItem[];
  cart: CartItem[];
  feedbackList: CustomerFeedbackEntry[];
  onSubmitFeedback: (entry: CustomerFeedbackEntry) => void;
  onAddToCart: (menuId: string, qty?: number) => void;
  onUpdateCartQuantity: (menuId: string, qty: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: Order) => void;
  onNavigate: (page: PageView) => void;
}

interface PendingParsedDraft {
  availableItems: Array<{ item: MenuItem; quantity: number }>;
  unavailableItems: MenuItem[];
  unrecognizedItems: string[];
  assistantMessage: string;
  transcript: string;
  mode: ParseEngineMode;
}

export function CustomerOrderPage({
  language,
  onChangeLanguage,
  menu,
  cart,
  feedbackList,
  onSubmitFeedback,
  onAddToCart,
  onUpdateCartQuantity,
  onClearCart,
  onPlaceOrder,
  onNavigate,
}: CustomerOrderPageProps) {
  const t = TRANSLATIONS[language];
  const speechWin = typeof window !== 'undefined' ? (window as WindowWithSpeech) : null;
  const speechRecognitionSupported = Boolean(
    speechWin?.SpeechRecognition || speechWin?.webkitSpeechRecognition
  );
  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [lastOrderTranscript, setLastOrderTranscript] = useState('');
  const [lastAiMode, setLastAiMode] = useState<ParseEngineMode>('manual');

  const [isParsing, setIsParsing] = useState(false);
  const [parseStatusError, setParseStatusError] = useState<string | null>(null);
  const [pendingDraft, setPendingDraft] = useState<PendingParsedDraft | null>(null);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);

  const [confirmStep, setConfirmStep] = useState<'cart' | 'confirm' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (active) {
          setGeminiConfigured(Boolean(data.geminiConfigured));
        }
      })
      .catch(() => {
        if (active) {
          setGeminiConfigured(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (speechSynthesisSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSynthesisSupported]);

  const speakText = (text: string) => {
    if (!speechSynthesisSupported || !voiceReplyEnabled || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGE_META[language].speechLocale;
      utterance.rate = 0.98;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis playback failures silently
    }
  };

  const handleToggleListening = () => {
    if (!speechRecognitionSupported || !speechWin) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    setSpeechError(null);
    const RecognitionCtor =
      speechWin.SpeechRecognition || speechWin.webkitSpeechRecognition;
    if (!RecognitionCtor) return;

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = LANGUAGE_META[language].speechLocale;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0]?.transcript ?? '';
        }
        setTranscript(combined.trim());
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setSpeechError(
          event.error === 'not-allowed'
            ? 'Microphone permission was denied. Please allow mic access or type your order below.'
            : `Voice capture error (${event.error}). You can type your order below.`
        );
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setSpeechError('Could not start microphone capture. Please use the text box below.');
      setIsListening(false);
    }
  };

  const buildDraftFromParsedItems = (
    rawItems: Array<{ menuId: string; quantity: number }>,
    unrecognizedItems: string[],
    assistantMessage: string,
    sourceText: string,
    mode: ParseEngineMode
  ): PendingParsedDraft => {
    const availableItems: Array<{ item: MenuItem; quantity: number }> = [];
    const unavailableItems: MenuItem[] = [];

    for (const entry of rawItems) {
      const menuItem = menu.find((m) => m.id === entry.menuId);
      if (!menuItem) continue;
      if (menuItem.available) {
        availableItems.push({ item: menuItem, quantity: entry.quantity });
      } else {
        unavailableItems.push(menuItem);
      }
    }

    const totalDraftPrice = availableItems.reduce(
      (sum, entry) => sum + entry.item.price * entry.quantity,
      0
    );

    const fallbackQuestion =
      availableItems.length > 0
        ? assistantMessage ||
          `Please confirm adding ${availableItems
            .map((e) => `${e.quantity} ${e.item.localizedNames[language]}`)
            .join(', ')} (₹${totalDraftPrice}) to your cart.`
        : assistantMessage ||
          'No available menu items matched your request. Please try again or pick from the menu below.';

    return {
      availableItems,
      unavailableItems,
      unrecognizedItems,
      assistantMessage: fallbackQuestion,
      transcript: sourceText,
      mode,
    };
  };

  const handleUnderstandOrder = async (textOverride?: string) => {
    const textToParse = (textOverride ?? transcript).trim();
    if (!textToParse) {
      setParseStatusError('Please speak or type your order before submitting.');
      return;
    }

    setIsParsing(true);
    setParseStatusError(null);
    setPendingDraft(null);

    try {
      const response = await fetch('/api/parse-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: textToParse,
          language,
        }),
      });
      const data = (await response.json()) as ParsedOrderResponse;

      if (data.source === 'gemini' && data.connected) {
        setGeminiConfigured(true);
        const draft = buildDraftFromParsedItems(
          data.items,
          data.unrecognizedItems,
          data.assistantMessage,
          textToParse,
          'gemini'
        );
        setPendingDraft(draft);
        speakText(draft.assistantMessage);
        return;
      }

      if (data.source === 'unavailable') {
        setGeminiConfigured(false);
        setParseStatusError(
          data.error || 'Gemini AI is not configured on the server. Showing Simulated Local Parser results.'
        );
        const local = parseOrderLocally(textToParse, language, menu);
        const draft = buildDraftFromParsedItems(
          local.items,
          local.unrecognizedItems,
          local.assistantMessage,
          textToParse,
          'simulated_local_fallback'
        );
        setPendingDraft(draft);
        speakText(draft.assistantMessage);
      } else {
        setParseStatusError(
          data.error || 'Gemini AI request failed. You can retry or run the Simulated Local Fallback.'
        );
      }
    } catch {
      setParseStatusError(
        'Could not reach server order parser. You can run the Simulated Local Fallback below.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  const handleRunSimulatedFallback = () => {
    const textToParse = transcript.trim();
    if (!textToParse) return;
    const local = parseOrderLocally(textToParse, language, menu);
    const draft = buildDraftFromParsedItems(
      local.items,
      local.unrecognizedItems,
      local.assistantMessage,
      textToParse,
      'simulated_local_fallback'
    );
    setPendingDraft(draft);
    speakText(draft.assistantMessage);
  };

  const handleConfirmDraftToCart = () => {
    if (!pendingDraft || pendingDraft.availableItems.length === 0) return;
    for (const entry of pendingDraft.availableItems) {
      onAddToCart(entry.item.id, entry.quantity);
    }
    setLastOrderTranscript(pendingDraft.transcript);
    setLastAiMode(pendingDraft.mode);
    setPendingDraft(null);
    setConfirmStep('cart');
  };

  const cartLineItems = useMemo(() => {
    return cart
      .map((entry) => {
        const menuItem = menu.find((m) => m.id === entry.menuId);
        if (!menuItem || entry.quantity <= 0) return null;
        return {
          menuItem,
          quantity: entry.quantity,
          lineTotal: menuItem.price * entry.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, menu]);

  const cartTotalAmount = useMemo(
    () => cartLineItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartLineItems]
  );

  const handleProceedToConfirm = () => {
    if (cartLineItems.length === 0) return;
    setFormError(null);
    setConfirmStep('confirm');
    const summaryPrompt =
      language === 'te'
        ? `మీ ఆర్డర్ మొత్తం ${cartTotalAmount} రూపాయలు. దయచేసి మీ పేరు మరియు ఫోన్ నంబర్ ఇచ్చి నిర్ధారించండి.`
        : language === 'hi'
          ? `आपके ऑर्डर का कुल बिल ${cartTotalAmount} रुपये है। कृपया नाम और फ़ोन नंबर भरकर पुष्टि करें।`
          : `Your order total is ${cartTotalAmount} rupees. Please confirm your details to place the order.`;
    speakText(summaryPrompt);
  };

  const handleSubmitFinalOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartLineItems.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const cleanAddress = customerAddress.trim();

    if (!cleanName || !cleanPhone) {
      setFormError('Please enter both your name and phone number to confirm the order.');
      return;
    }

    const orderNumber = `VV-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: Order = {
      id: orderNumber,
      createdAt: new Date().toISOString(),
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerAddress: cleanAddress || 'Pickup / Cloud Kitchen Counter',
      items: cartLineItems.map((line) => ({
        menuId: line.menuItem.id,
        name: line.menuItem.name,
        unitPrice: line.menuItem.price,
        quantity: line.quantity,
        lineTotal: line.lineTotal,
      })),
      totalAmount: cartTotalAmount,
      status: 'Pending',
      language,
      transcript:
        lastOrderTranscript ||
        cartLineItems
          .map((l) => `${l.quantity} ${l.menuItem.localizedNames[language]}`)
          .join(', '),
      customerNote: customerNote.trim() || undefined,
      aiMode: lastAiMode,
      isDemo: false,
    };

    onPlaceOrder(newOrder);
    onClearCart();
    setPlacedOrder(newOrder);
    setConfirmStep('success');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCustomerNote('');
    setTranscript('');
    setLastOrderTranscript('');
  };

  const handleFillSampleCustomer = () => {
    setCustomerName('Ananya Reddy');
    setCustomerPhone('+91 98491 55210');
    setCustomerAddress('Plot 18, Jubilee Hills Road No. 5, Hyderabad');
    setCustomerNote('Loved the Chicken Biryani last time! Please send extra raita.');
    setFormError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {t.orderPage.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600">
            {t.orderPage.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {speechSynthesisSupported ? (
            <button
              type="button"
              onClick={() => setVoiceReplyEnabled((prev) => !prev)}
              aria-pressed={voiceReplyEnabled}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                voiceReplyEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {voiceReplyEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {voiceReplyEnabled
                  ? t.orderPage.voiceReadbackOn
                  : t.orderPage.voiceReadbackOff}
              </span>
            </button>
          ) : null}

          <div
            role="group"
            aria-label="Order Language"
            className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200"
          >
            {(['en', 'te', 'hi'] as Language[]).map((langCode) => (
              <button
                key={langCode}
                type="button"
                onClick={() => onChangeLanguage(langCode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === langCode
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {LANGUAGE_META[langCode].nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
                {t.orderPage.voiceAssistantTitle}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{LANGUAGE_META[language].label} ({LANGUAGE_META[language].speechLocale})</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    geminiConfigured === true
                      ? 'text-emerald-700 font-medium'
                      : 'text-amber-700 font-medium'
                  }
                >
                  {geminiConfigured === true
                    ? t.orderPage.geminiConnectedLabel
                    : geminiConfigured === false
                      ? `${t.orderPage.geminiDisconnectedLabel} (${t.orderPage.simulatedFallbackBadge})`
                      : 'Checking server AI status…'}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-5">{t.orderPage.speakHint}</p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-5">
              <button
                type="button"
                disabled={!speechRecognitionSupported}
                onClick={handleToggleListening}
                className={`inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
                  !speechRecognitionSupported
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : isListening
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                    <span>{t.orderPage.stopMic}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>{t.orderPage.startMic}</span>
                  </>
                )}
              </button>

              {isListening ? (
                <span className="text-sm font-medium text-rose-700">
                  {t.orderPage.listening}
                </span>
              ) : !speechRecognitionSupported ? (
                <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {t.orderPage.micUnsupported}
                </span>
              ) : null}
            </div>

            {speechError ? (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{speechError}</span>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="order-transcript-input"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {t.orderPage.transcriptLabel}
              </label>
              <textarea
                id="order-transcript-input"
                rows={2}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder={t.orderPage.transcriptPlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-amber-600 focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">
                  {t.orderPage.samplePhrasesLabel}
                </span>
                {t.orderPage.samplePhrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setTranscript(phrase);
                      void handleUnderstandOrder(phrase);
                    }}
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 transition-colors cursor-pointer"
                  >
                    {phrase}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isParsing || !transcript.trim()}
                  onClick={() => void handleUnderstandOrder()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{isParsing ? t.orderPage.parsingBtn : t.orderPage.understandBtn}</span>
                </button>
              </div>
            </div>

            {parseStatusError ? (
              <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                  <span>{parseStatusError}</span>
                </div>
                {!pendingDraft && transcript.trim() ? (
                  <button
                    type="button"
                    onClick={handleRunSimulatedFallback}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.orderPage.useSimulatedFallbackBtn}
                  </button>
                ) : null}
              </div>
            ) : null}

            {pendingDraft ? (
              <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {t.orderPage.confirmParsedTitle}
                  </h3>
                  <span className="text-xs font-medium text-slate-500">
                    {pendingDraft.mode === 'gemini'
                      ? 'Parsed via Gemini AI · Menu-Verified Prices'
                      : `${t.orderPage.simulatedFallbackBadge} · Menu-Verified Prices`}
                  </span>
                </div>

                <p className="text-sm text-slate-700 mb-3">
                  {pendingDraft.assistantMessage}
                </p>

                {speechSynthesisSupported ? (
                  <button
                    type="button"
                    onClick={() => speakText(pendingDraft.assistantMessage)}
                    className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.orderPage.speakReplyBtn}</span>
                  </button>
                ) : null}

                {pendingDraft.availableItems.length > 0 ? (
                  <ul className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg mb-3">
                    {pendingDraft.availableItems.map(({ item, quantity }) => (
                      <li
                        key={item.id}
                        className="px-3.5 py-2.5 flex items-center justify-between text-sm"
                      >
                        <span className="font-medium text-slate-900">
                          {quantity} × {item.localizedNames[language]}
                        </span>
                        <span className="font-mono text-slate-700 tabular-nums">
                          ₹{item.price * quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {pendingDraft.unavailableItems.length > 0 ? (
                  <p className="text-xs text-rose-700 mb-2">
                    {t.orderPage.unavailableWarning}{' '}
                    {pendingDraft.unavailableItems
                      .map((m) => m.localizedNames[language])
                      .join(', ')}
                  </p>
                ) : null}

                {pendingDraft.unrecognizedItems.length > 0 ? (
                  <p className="text-xs text-slate-600 mb-3">
                    {t.orderPage.unrecognizedWarning}{' '}
                    {pendingDraft.unrecognizedItems.join(', ')}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2.5">
                  {pendingDraft.availableItems.length > 0 ? (
                    <button
                      type="button"
                      onClick={handleConfirmDraftToCart}
                      className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {t.orderPage.addParsedToCartBtn}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPendingDraft(null)}
                    className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    {t.orderPage.discardParsedBtn}
                  </button>
                </div>
              </div>
            ) : null}
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t.orderPage.menuTitle}
              </h2>
              <span className="text-xs text-slate-500">
                4 items · Fixed Kitchen Rates
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {menu.map((item) => {
                const cartEntry = cart.find((c) => c.menuId === item.id);
                const qtyInCart = cartEntry?.quantity ?? 0;

                return (
                  <article
                    key={item.id}
                    className={`bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col ${
                      !item.available ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <DishImage
                        src={MENU_IMAGE_PATHS[item.id] ?? ''}
                        alt={item.localizedNames[language]}
                        title={item.localizedNames[language]}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-4 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                          <span>
                            {item.category} · {item.prepTimeMins} {t.orderPage.prepTimeUnit}
                          </span>
                          <span
                            className={`font-semibold ${
                              item.available ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {item.available
                              ? t.orderPage.availableLabel
                              : t.orderPage.unavailableLabel}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {item.localizedNames[language]}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {item.localizedDescriptions[language]}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          ₹{item.price}
                        </span>

                        {!item.available ? (
                          <span className="text-xs font-medium text-rose-700">
                            {t.orderPage.unavailableLabel}
                          </span>
                        ) : qtyInCart > 0 ? (
                          <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg p-1 border border-slate-200">
                            <button
                              type="button"
                              aria-label={`Decrease ${item.name} quantity`}
                              onClick={() => onUpdateCartQuantity(item.id, qtyInCart - 1)}
                              className="w-8 h-8 rounded-md bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums">
                              {qtyInCart}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase ${item.name} quantity`}
                              onClick={() => onUpdateCartQuantity(item.id, qtyInCart + 1)}
                              className="w-8 h-8 rounded-md bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(item.id, 1);
                              if (confirmStep === 'success') setConfirmStep('cart');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.orderPage.addBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-700" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {t.orderPage.cartTitle}
                </h2>
              </div>
              {cartLineItems.length > 0 && confirmStep === 'cart' ? (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>

            {confirmStep === 'success' && placedOrder ? (
              <div className="py-6">
                <div className="flex items-center gap-2.5 text-emerald-700 mb-3">
                  <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {t.orderPage.orderSuccessTitle}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 mb-4">
                  {t.orderPage.orderSuccessSubtitle}
                </p>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm space-y-2 mb-5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Order ID</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {placedOrder.id}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer</span>
                    <span className="font-medium text-slate-900">
                      {placedOrder.customerName}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 space-y-1">
                    {placedOrder.items.map((item) => (
                      <div key={item.menuId} className="flex justify-between text-xs text-slate-700">
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-mono tabular-nums">₹{item.lineTotal}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-semibold text-slate-900">
                    <span>{t.orderPage.totalPayableLabel}</span>
                    <span className="font-mono tabular-nums">₹{placedOrder.totalAmount}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('owner')}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.orderPage.viewOwnerDashboardBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlacedOrder(null);
                      setConfirmStep('cart');
                    }}
                    className="w-full py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t.orderPage.newOrderBtn}
                  </button>
                </div>
              </div>
            ) : cartLineItems.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  {t.orderPage.emptyCartTitle}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  {t.orderPage.emptyCartDesc}
                </p>
              </div>
            ) : confirmStep === 'cart' ? (
              <div className="pt-4">
                <ul className="divide-y divide-slate-100">
                  {cartLineItems.map(({ menuItem, quantity, lineTotal }) => (
                    <li key={menuItem.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {menuItem.localizedNames[language]}
                        </p>
                        <p className="text-xs font-mono text-slate-500 tabular-nums">
                          ₹{menuItem.price} × {quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            aria-label={`Remove one ${menuItem.name}`}
                            onClick={() => onUpdateCartQuantity(menuItem.id, quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-slate-900 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${menuItem.name}`}
                            onClick={() => onUpdateCartQuantity(menuItem.id, quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:text-slate-900 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="w-14 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          ₹{lineTotal}
                        </span>

                        <button
                          type="button"
                          aria-label={`Remove ${menuItem.name}`}
                          onClick={() => onUpdateCartQuantity(menuItem.id, 0)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>{t.orderPage.itemTotalLabel}</span>
                    <span className="font-mono tabular-nums">₹{cartTotalAmount}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-slate-900 pt-1">
                    <span>{t.orderPage.totalPayableLabel}</span>
                    <span className="font-mono tabular-nums">₹{cartTotalAmount}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProceedToConfirm}
                  className="mt-5 w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.orderPage.reviewConfirmBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitFinalOrder} className="pt-4 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {t.orderPage.confirmOrderHeading}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {t.orderPage.confirmOrderPrompt}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  {cartLineItems.map(({ menuItem, quantity, lineTotal }) => (
                    <div key={menuItem.id} className="flex justify-between text-slate-700">
                      <span>
                        {quantity} × {menuItem.localizedNames[language]}
                      </span>
                      <span className="font-mono tabular-nums">₹{lineTotal}</span>
                    </div>
                  ))}
                  <div className="pt-1.5 border-t border-slate-200 flex justify-between font-bold text-slate-900 text-sm">
                    <span>{t.orderPage.totalPayableLabel}</span>
                    <span className="font-mono tabular-nums">₹{cartTotalAmount}</span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleFillSampleCustomer}
                    className="text-xs font-medium text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    {t.orderPage.fillDemoCustomer}
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="cust-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {t.orderPage.nameLabel} *
                    </label>
                    <input
                      id="cust-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ramesh Naidu"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {t.orderPage.phoneLabel} *
                    </label>
                    <input
                      id="cust-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98480 12345"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-address"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {t.orderPage.addressLabel}
                    </label>
                    <textarea
                      id="cust-address"
                      rows={2}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Flat 202, Madhapur, Hyderabad"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cust-note"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {t.orderPage.noteLabel}
                    </label>
                    <textarea
                      id="cust-note"
                      rows={2}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder={t.orderPage.notePlaceholder}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                </div>

                {formError ? (
                  <p className="text-xs text-rose-700 font-medium">{formError}</p>
                ) : null}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmStep('cart')}
                    className="px-4 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
                  >
                    {t.orderPage.backToCartBtn}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.orderPage.placeOrderBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Customer Feedback & Reviews */}
      <div className="mt-8">
        <CustomerFeedbackSection
          language={language}
          feedbackList={feedbackList}
          onSubmitFeedback={onSubmitFeedback}
          defaultOrderId={placedOrder?.id ?? ''}
        />
      </div>
    </div>
  );
}
