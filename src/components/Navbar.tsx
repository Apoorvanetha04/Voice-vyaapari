import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LANGUAGE_META, TRANSLATIONS } from '../i18n/translations.ts';
import type { Language, PageView } from '../types.ts';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  cartCount: number;
  unreadNotifications: number;
}

const LANGUAGES: Language[] = ['en', 'te', 'hi'];

export function Navbar({
  currentPage,
  onNavigate,
  language,
  onChangeLanguage,
  cartCount,
  unreadNotifications,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const handleNav = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative md:sticky md:top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
        >
          Voice Vyapari
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
              currentPage === 'home'
                ? 'border-amber-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleNav('order')}
            className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
              currentPage === 'order'
                ? 'border-amber-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {t.nav.order}
            {cartCount > 0 ? (
              <span className="ml-1.5 font-mono text-xs text-amber-700 tabular-nums">
                ({cartCount})
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => handleNav('owner')}
            className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
              currentPage === 'owner'
                ? 'border-amber-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {t.nav.owner}
            {unreadNotifications > 0 ? (
              <span className="ml-1.5 font-mono text-xs text-amber-700 tabular-nums">
                ({unreadNotifications})
              </span>
            ) : null}
          </button>
        </nav>

        {/* Zone 3: Language Selector + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Select Language"
            className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200"
          >
            {LANGUAGES.map((langCode) => {
              const active = language === langCode;
              return (
                <button
                  key={langCode}
                  type="button"
                  onClick={() => onChangeLanguage(langCode)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="hidden sm:inline">{LANGUAGE_META[langCode].nativeLabel}</span>
                  <span className="sm:hidden">{LANGUAGE_META[langCode].shortCode}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-600"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
              currentPage === 'home'
                ? 'bg-amber-50 text-amber-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleNav('order')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer flex items-center justify-between ${
              currentPage === 'order'
                ? 'bg-amber-50 text-amber-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{t.nav.order}</span>
            {cartCount > 0 ? (
              <span className="font-mono text-xs text-amber-700 tabular-nums">({cartCount})</span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => handleNav('owner')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer flex items-center justify-between ${
              currentPage === 'owner'
                ? 'bg-amber-50 text-amber-900 font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{t.nav.owner}</span>
            {unreadNotifications > 0 ? (
              <span className="font-mono text-xs text-amber-700 tabular-nums">
                ({unreadNotifications})
              </span>
            ) : null}
          </button>
        </nav>
      ) : null}
    </header>
  );
}
