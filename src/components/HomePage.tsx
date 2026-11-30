import { ArrowRight, Mic } from 'lucide-react';
import { HERO_IMAGE_PATH, MENU_IMAGE_PATHS } from '../data/menuImages.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, MenuItem, PageView } from '../types.ts';
import { DishImage } from './DishImage.tsx';

interface HomePageProps {
  language: Language;
  menu: MenuItem[];
  onNavigate: (page: PageView) => void;
  onQuickAddAndOrder: (menuId: string) => void;
}

export function HomePage({
  language,
  menu,
  onNavigate,
  onQuickAddAndOrder,
}: HomePageProps) {
  const t = TRANSLATIONS[language];

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Section 1: Split Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-amber-700 mb-3">
              {t.home.kicker}
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {t.brandName}
            </h1>
            <p
              className="mt-3 font-display text-xl sm:text-2xl font-semibold text-slate-700"
              style={{ textWrap: 'balance' }}
            >
              {t.tagline}
            </p>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              {t.home.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('order')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm sm:text-base shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.primaryCta}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('owner')}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-900 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                <span>{t.home.secondaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[280px] sm:min-h-[360px]">
              <DishImage
                src={HERO_IMAGE_PATH}
                alt="Indian cloud kitchen spread featuring Hyderabadi Chicken Biryani, Paneer Curry, and South Indian Idli"
                title="Voice Vyapari Cloud Kitchen"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 4-Column Capability Strip */}
      <section className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mb-8">
            {t.home.capabilitiesTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.home.capabilities.map((cap, idx) => (
              <div key={cap.title} className="flex flex-col">
                <span className="font-mono text-xs font-semibold text-amber-700 tabular-nums mb-2">
                  0{idx + 1}.
                </span>
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  {cap.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cap.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Cloud Kitchen Menu */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-12">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                {t.home.menuPreviewTitle}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                {t.home.menuPreviewSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('order')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.home.primaryCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {menu.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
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
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.available
                            ? 'text-emerald-700 font-medium'
                            : 'text-rose-700 font-medium'
                        }
                      >
                        {item.available
                          ? t.orderPage.availableLabel
                          : t.orderPage.unavailableLabel}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">
                      {item.localizedNames[language]}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.localizedDescriptions[language]}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      ₹{item.price}
                    </span>
                    <button
                      type="button"
                      disabled={!item.available}
                      onClick={() => onQuickAddAndOrder(item.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        item.available
                          ? 'bg-slate-900 hover:bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {item.available ? t.home.orderNow : t.orderPage.unavailableLabel}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>{t.home.footerNote}</p>
          <span className="font-mono text-slate-400 whitespace-nowrap shrink-0">
            © 2026 Voice Vyapari
          </span>
        </div>
      </footer>
    </div>
  );
}
