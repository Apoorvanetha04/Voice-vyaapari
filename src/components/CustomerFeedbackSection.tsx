import { CheckCircle2, MessageSquarePlus, Star } from 'lucide-react';
import { useState } from 'react';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type { CustomerFeedbackEntry, Language } from '../types.ts';

interface CustomerFeedbackSectionProps {
  language: Language;
  feedbackList: CustomerFeedbackEntry[];
  onSubmitFeedback: (entry: CustomerFeedbackEntry) => void;
  defaultOrderId?: string;
}

export function CustomerFeedbackSection({
  language,
  feedbackList,
  onSubmitFeedback,
  defaultOrderId = '',
}: CustomerFeedbackSectionProps) {
  const t = TRANSLATIONS[language];
  const [customerName, setCustomerName] = useState('');
  const [orderId, setOrderId] = useState(defaultOrderId);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const entry: CustomerFeedbackEntry = {
      id: `FB-${Date.now()}`,
      orderId: orderId.trim() || undefined,
      customerName: customerName.trim() || 'Guest Customer',
      rating,
      comment: comment.trim(),
      tags: selectedTags,
      language,
      createdAt: new Date().toISOString(),
    };

    onSubmitFeedback(entry);
    setComment('');
    setSelectedTags([]);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 5000);
  };

  return (
    <section
      aria-label={t.feedback.title}
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              {t.feedback.title}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            {t.feedback.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Feedback Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-4">
          {submittedNotice ? (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-3 flex items-center gap-2 text-xs sm:text-sm font-medium text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{t.feedback.thankYouTitle}</span>
            </div>
          ) : null}

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-1.5">
              {t.feedback.ratingLabel}
            </p>
            <div className="flex items-center gap-1.5" role="group" aria-label={t.feedback.ratingLabel}>
              {([1, 2, 3, 4, 5] as const).map((starValue) => {
                const active = starValue <= rating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    aria-label={`${starValue} stars`}
                    onClick={() => setRating(starValue)}
                    className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-50 border-amber-300 text-amber-600'
                        : 'bg-white border-slate-200 text-slate-300 hover:text-amber-400'
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${active ? 'fill-amber-500 text-amber-500' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
              <span className="ml-2 font-mono text-xs font-bold text-slate-700 tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {t.feedback.tags.map((tag) => {
              const selected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="fb-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                {t.feedback.nameLabel}
              </label>
              <input
                id="fb-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Priya / Ramesh"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="fb-order-id"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                {t.feedback.orderIdLabel}
              </label>
              <input
                id="fb-order-id"
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="VV-1043"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 font-mono focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="fb-comment"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              {t.feedback.commentLabel} *
            </label>
            <textarea
              id="fb-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.feedback.commentPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-amber-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!comment.trim()}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.feedback.submitBtn}
          </button>
        </form>

        {/* Recent Customer Feedback Wall */}
        <div className="lg:col-span-6 space-y-3">
          <p className="text-xs font-semibold text-slate-700">
            {t.feedback.recentTitle} ({feedbackList.length})
          </p>
          <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {feedbackList.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.customerName}
                    </span>
                    {item.orderId ? (
                      <span className="font-mono text-[11px] text-slate-500">
                        · {item.orderId}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-slate-500">
                      · {LANGUAGE_META[item.language].nativeLabel}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-amber-700 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                    {item.rating}/5
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  “{item.comment}”
                </p>

                {item.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
