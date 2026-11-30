import { Printer, X } from 'lucide-react';
import { useEffect } from 'react';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, Order } from '../types.ts';

interface OrderReceiptModalProps {
  order: Order | null;
  language: Language;
  onClose: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function OrderReceiptModal({
  order,
  language,
  onClose,
}: OrderReceiptModalProps) {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:block"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-auto print:max-w-none print:rounded-none print:border-0 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 print:hidden">
          <h2
            id="receipt-modal-title"
            className="font-display text-sm font-bold text-slate-900"
          >
            {t.receipt.title}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.receipt.printNowBtn}</span>
            </button>
            <button
              type="button"
              aria-label={t.receipt.closeBtn}
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 text-slate-900 print:p-2">
          <div className="text-center pb-5 border-b border-dashed border-slate-300">
            <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {t.brandName}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              {t.tagline}
            </p>
            <p className="mt-2 text-xs font-mono text-slate-500">
              {t.receipt.title}
            </p>
          </div>

          <dl className="py-4 border-b border-dashed border-slate-300 grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
            <div>
              <dt className="text-slate-500">{t.receipt.orderIdLabel}</dt>
              <dd className="font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                {order.id}
              </dd>
            </div>
            <div className="text-right">
              <dt className="text-slate-500">{t.receipt.dateLabel}</dt>
              <dd className="font-mono text-slate-900 tabular-nums mt-0.5">
                {formatDateTime(order.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t.receipt.statusLabel}</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {t.ownerPage.statuses[order.status]}
              </dd>
            </div>
            <div className="text-right">
              <dt className="text-slate-500">{t.receipt.languageLabel}</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {LANGUAGE_META[order.language].nativeLabel}
              </dd>
            </div>
          </dl>

          <div className="py-4 border-b border-dashed border-slate-300 text-xs space-y-1">
            <p>
              <span className="text-slate-500">{t.receipt.customerLabel}: </span>
              <span className="font-semibold text-slate-900">{order.customerName}</span>
            </p>
            <p>
              <span className="text-slate-500">{t.receipt.phoneLabel}: </span>
              <span className="font-mono text-slate-900 tabular-nums">
                {order.customerPhone}
              </span>
            </p>
            <p>
              <span className="text-slate-500">{t.receipt.addressLabel}: </span>
              <span className="text-slate-800">{order.customerAddress}</span>
            </p>
            {order.transcript ? (
              <p className="pt-1 text-slate-600">
                <span className="text-slate-500">{t.ownerPage.transcriptPrefix}: </span>
                “{order.transcript}”
              </p>
            ) : null}
          </div>

          <div className="py-4 border-b border-dashed border-slate-300">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 text-left font-semibold">{t.receipt.itemCol}</th>
                  <th className="pb-2 text-right font-semibold">{t.receipt.qtyCol}</th>
                  <th className="pb-2 text-right font-semibold">{t.receipt.rateCol}</th>
                  <th className="pb-2 text-right font-semibold">{t.receipt.amountCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <tr key={item.menuId}>
                    <td className="py-2 pr-2 font-medium text-slate-900">
                      {item.name}
                    </td>
                    <td className="py-2 text-right font-mono text-slate-700 tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2 text-right font-mono text-slate-700 tabular-nums">
                      ₹{item.unitPrice}
                    </td>
                    <td className="py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      ₹{item.lineTotal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="py-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-xs text-slate-600">
              <span>{t.receipt.subtotalLabel}</span>
              <span className="font-mono tabular-nums">₹{order.totalAmount}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-1">
              <span>{t.receipt.totalPayableLabel}</span>
              <span className="font-mono tabular-nums">₹{order.totalAmount}</span>
            </div>
          </div>

          <p className="pt-4 border-t border-dashed border-slate-300 text-center text-xs text-slate-500">
            {t.receipt.thankYouNote}
          </p>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            {t.receipt.closeBtn}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.receipt.printNowBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
