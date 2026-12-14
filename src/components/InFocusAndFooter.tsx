import React from 'react';
import { NAV_ITEMS, UI_STRINGS } from '../data/newsData';
import { CategoryKey, LanguageCode } from '../types/news';
import { BottomSocialRow, UsNewsHeaderLogo } from './BrandVisuals';

interface InFocusAndFooterProps {
  language: LanguageCode;
  onSelectCategory: (cat: CategoryKey) => void;
}

export function InFocusAndFooter({
  language,
  onSelectCategory,
}: InFocusAndFooterProps) {
  const t = UI_STRINGS[language];

  return (
    <footer className="mt-8 bg-white">
      {/* LARGE YOUTUBE & FACEBOOK ICONS IN A SINGLE HORIZONTAL LINE */}
      <BottomSocialRow heading={t.followChannels} />

      {/* CLEAN EDITORIAL FOOTER (NO PUBLIC CMS BUTTON, NO EXTRA SOCIAL ICONS) */}
      <div className="bg-[#0B162C] text-neutral-300">
        <div className="max-w-[960px] mx-auto px-3 sm:px-4 py-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <button
              type="button"
              onClick={() => onSelectCategory('Home')}
              className="bg-white rounded px-2.5 py-1.5 inline-flex items-center cursor-pointer self-start"
            >
              <UsNewsHeaderLogo />
            </button>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onSelectCategory('Home')}
                className="hover:text-[#FFD000] transition-colors cursor-pointer"
              >
                {t.nationalNews}
              </button>
              {NAV_ITEMS.slice(1, 7).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectCategory(item.key)}
                  className="hover:text-[#FFD000] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-200/70">
            <p>© {new Date().getFullYear()} UsNewstoday. All rights reserved.</p>
            <p>U.S. &amp; International Digital News Network</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
