import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Menu,
  Search,
  X,
} from 'lucide-react';
import {
  LANGUAGES,
  NAV_ITEMS,
  UI_STRINGS,
  WORLD_CLOCK_ZONES,
} from '../data/newsData';
import { CategoryKey, LanguageCode, NewsArticle } from '../types/news';
import { SocialMediaBar, UsNewsHeaderLogo } from './BrandVisuals';

interface HeaderProps {
  activeCategory: CategoryKey;
  activeSubTopic: string | null;
  onSelectCategory: (cat: CategoryKey, subTopic?: string | null) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  trendingArticles: NewsArticle[];
  breakingArticles: NewsArticle[];
  onOpenArticle: (article: NewsArticle) => void;
}

const TRENDING_SHORTCUTS: { label: string; articleId: string }[] = [
  { label: 'NEXTEARN Official', articleId: 'hero-nextearn-official-announcement' },
  { label: 'Google Play Dec 20', articleId: 'top-4-nextearn-google-play-launch' },
  { label: 'Arsenal 4–1', articleId: 'top-3-football-news' },
  { label: 'Trump–Xi G20', articleId: 'top-5-g20-trump-xi' },
  { label: 'Fed Rate 4.25%', articleId: 'us-week-2-fed-rate-hike' },
  { label: 'Inditex €30.53B', articleId: 'inditex-1-nine-month-sales' },
];

export function Header({
  activeCategory,
  activeSubTopic,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  language,
  onChangeLanguage,
  trendingArticles,
  breakingArticles,
  onOpenArticle,
}: HeaderProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedZoneIdx, setSelectedZoneIdx] = useState(0);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const alertsRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  const t = UI_STRINGS[language];
  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const activeZone = WORLD_CLOCK_ZONES[selectedZoneIdx] || WORLD_CLOCK_ZONES[0];

  // Live 1-second tick for the 24-Hour World Clock Watch
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langRef.current && !langRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(target)) {
        setAlertsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const formatWorldTime24 = (tz: string) => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
    } catch {
      return now.toTimeString().slice(0, 8);
    }
  };

  const formattedToday = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleTrendingClick = (articleId: string) => {
    const found = trendingArticles.find((a) => a.id === articleId);
    if (found) {
      onOpenArticle(found);
    }
  };

  const scrollTrendingRight = () => {
    if (stripRef.current) {
      stripRef.current.scrollBy({ left: 180, behavior: 'smooth' });
    }
  };

  return (
    <header className="w-full sticky top-0 z-40 bg-white">
      {/* 1. TOP WORLD CLOCK WATCH & LANGUAGE SELECTOR BAR */}
      <div className="w-full bg-[#0B162C] text-white border-b border-white/10">
        <div className="max-w-[960px] mx-auto px-3 sm:px-4 min-h-[38px] py-1 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Left: Clickable Language Dropdown (6 Languages, default English) */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((v) => !v)}
              aria-expanded={langMenuOpen}
              aria-label="Select website language"
              className="inline-flex items-center gap-1.5 rounded bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white font-semibold transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#FFD000] shrink-0" />
              <span>{currentLang.native}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80 shrink-0" />
            </button>

            {langMenuOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-1.5 w-48 rounded-md bg-white text-[#111111] border border-neutral-200 shadow-xl py-1 z-50"
              >
                {LANGUAGES.map((lang) => {
                  const isSelected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChangeLanguage(lang.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0E4D92] text-white font-bold'
                          : 'hover:bg-neutral-100 text-neutral-800'
                      }`}
                    >
                      <span>{lang.native}</span>
                      <span
                        className={`text-[10px] ${
                          isSelected ? 'text-blue-100' : 'text-neutral-500'
                        }`}
                      >
                        {lang.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Live 24-Hour World Clock Watch */}
          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
            <span className="hidden md:inline text-[11px] text-blue-200/85">
              {formattedToday}
            </span>

            <div
              className="inline-flex items-center gap-1.5 rounded bg-[#070E1C] border border-white/15 px-2.5 py-1 shadow-inner"
              title={`${t.worldClockLabel} — ${activeZone.city} (24H)`}
            >
              <Clock className="w-3.5 h-3.5 text-[#FFD000] shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                {activeZone.city}
              </span>
              <span className="font-mono font-bold text-xs sm:text-[13px] text-[#FFD000] tabular-nums tracking-tight">
                {formatWorldTime24(activeZone.tz)}
              </span>
              <span className="text-[9px] font-bold text-white/60 uppercase">
                24H
              </span>
            </div>

            {/* World Cities Switcher */}
            <div className="hidden sm:flex items-center gap-1">
              {WORLD_CLOCK_ZONES.map((z, idx) => (
                <button
                  key={z.code}
                  type="button"
                  onClick={() => setSelectedZoneIdx(idx)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                    idx === selectedZoneIdx
                      ? 'bg-[#1D63D8] text-white'
                      : 'text-blue-200/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {z.code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN WHITE HEADER BAR (EXACT MATCH TO SCREENSHOT) */}
      <div className="w-full bg-white border-b border-neutral-200">
        <div className="max-w-[960px] mx-auto px-3 sm:px-4 h-[54px] flex items-center justify-between gap-2">
          {/* Left: Hamburger + US Circle + U.S. News / UsNewstoday + Flag + YouTube & Facebook */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label={drawerOpen ? 'Close sections menu' : 'Open sections menu'}
              aria-expanded={drawerOpen}
              className="w-9 h-9 rounded flex items-center justify-center text-[#111111] hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
            >
              {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectCategory('Home', null)}
              className="text-left cursor-pointer shrink-0"
            >
              <UsNewsHeaderLogo />
            </button>

            <SocialMediaBar size="md" />
          </div>

          {/* Right: Search Icon + Bell Icon */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search"
              aria-expanded={searchOpen}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen || searchQuery
                  ? 'bg-[#0E4D92] text-white'
                  : 'text-[#111111] hover:bg-neutral-100'
              }`}
            >
              <Search className="w-5 h-5 stroke-[2]" />
            </button>

            {/* Breaking Alerts Bell */}
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="Breaking news alerts"
                aria-expanded={alertsOpen}
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#111111] hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5 stroke-[2]" />
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#DC1E28]" />
              </button>

              {alertsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-md bg-white border border-neutral-200 shadow-xl z-50 overflow-hidden">
                  <div className="px-3.5 py-2.5 bg-[#0B162C] text-white text-xs font-extrabold flex items-center justify-between">
                    <span>Breaking News Alerts</span>
                    <span className="text-[#FFD000]">Dec 13, 2026</span>
                  </div>
                  <div className="divide-y divide-neutral-100 max-h-72 overflow-y-auto">
                    {breakingArticles.slice(0, 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onOpenArticle(item);
                          setAlertsOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-neutral-50 transition-colors cursor-pointer"
                      >
                        <div className="text-[10px] font-bold text-[#1D63D8] uppercase">
                          {item.category} · {item.views}
                        </div>
                        <div className="text-xs font-bold text-[#111111] line-clamp-2 mt-0.5">
                          {item.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expandable Search Input */}
        {(searchOpen || searchQuery.length > 0) && (
          <div className="border-t border-neutral-100 bg-[#F8FAFC] px-3 sm:px-4 py-2.5">
            <div className="max-w-[960px] mx-auto relative flex items-center">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                autoFocus={searchOpen}
                className="w-full h-9 rounded border border-neutral-300 bg-white pl-9 pr-9 text-sm text-[#111111] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1D63D8]"
              />
              {(searchQuery || searchOpen) && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    setSearchOpen(false);
                  }}
                  aria-label="Close search"
                  className="absolute right-2.5 text-neutral-500 hover:text-black p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. SECONDARY TRENDING TOPICS STRIP (MATCHING SCREENSHOT) */}
      <div className="w-full bg-white border-b border-neutral-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="max-w-[960px] mx-auto px-3 sm:px-4 h-[40px] flex items-center justify-between gap-2">
          <div
            ref={stripRef}
            className="flex-1 overflow-x-auto no-scrollbar flex items-center whitespace-nowrap"
          >
            {TRENDING_SHORTCUTS.map((item, idx) => (
              <React.Fragment key={item.articleId}>
                {idx > 0 && (
                  <span className="h-4 w-[1px] bg-neutral-200 mx-3 shrink-0" aria-hidden="true" />
                )}
                <button
                  type="button"
                  onClick={() => handleTrendingClick(item.articleId)}
                  className="text-[13px] font-medium text-[#222222] hover:text-[#1D63D8] transition-colors cursor-pointer shrink-0"
                >
                  {item.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollTrendingRight}
            aria-label="More trending headlines"
            className="w-7 h-7 flex items-center justify-center text-neutral-600 hover:text-black shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. HAMBURGER NAVIGATION DRAWER (NO PUBLIC CMS LINK) */}
      {drawerOpen && (
        <div className="w-full bg-white border-b border-neutral-200 shadow-lg">
          <div className="max-w-[960px] mx-auto px-3 sm:px-4 py-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('Home', null);
                  setDrawerOpen(false);
                }}
                className={`px-3 py-2 rounded text-xs font-bold cursor-pointer transition-colors ${
                  activeCategory === 'Home'
                    ? 'bg-[#0E4D92] text-white'
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                {t.nationalNews} (All)
              </button>

              {NAV_ITEMS.map((item) => {
                const active = activeCategory === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onSelectCategory(item.key, null);
                      setDrawerOpen(false);
                    }}
                    className={`px-3 py-2 rounded text-xs font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0E4D92] text-white'
                        : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {activeCategory !== 'Home' && (
              <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-1.5">
                {NAV_ITEMS.find((n) => n.key === activeCategory)?.subTopics.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => {
                      onSelectCategory(activeCategory, sub);
                      setDrawerOpen(false);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      activeSubTopic === sub
                        ? 'bg-[#1D63D8] text-white'
                        : 'bg-neutral-50 border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {/* Mobile World Clock Switcher inside Drawer */}
            <div className="sm:hidden pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-neutral-500">
                {t.worldClockLabel}:
              </span>
              <div className="flex items-center gap-1">
                {WORLD_CLOCK_ZONES.map((z, idx) => (
                  <button
                    key={z.code}
                    type="button"
                    onClick={() => setSelectedZoneIdx(idx)}
                    className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                      idx === selectedZoneIdx
                        ? 'bg-[#0E4D92] text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {z.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
