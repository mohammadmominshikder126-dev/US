import React from 'react';
import { ArrowLeft, Eye, SearchX } from 'lucide-react';
import { NAV_ITEMS, UI_STRINGS, getArticleVisitUrl } from '../data/newsData';
import { CategoryKey, LanguageCode, NewsArticle } from '../types/news';
import { ArticleVisual } from './BrandVisuals';

interface CategoryFeedViewProps {
  title: string;
  subtitle?: string;
  activeCategory: CategoryKey;
  activeSubTopic: string | null;
  articles: NewsArticle[];
  language: LanguageCode;
  onSelectSubTopic: (sub: string | null) => void;
  onBackHome: () => void;
  onOpenArticle: (article: NewsArticle) => void;
}

export function CategoryFeedView({
  title,
  subtitle,
  activeCategory,
  activeSubTopic,
  articles,
  language,
  onSelectSubTopic,
  onBackHome,
  onOpenArticle,
}: CategoryFeedViewProps) {
  const navConfig = NAV_ITEMS.find((n) => n.key === activeCategory);
  const t = UI_STRINGS[language];

  return (
    <section className="max-w-[780px] mx-auto px-3 sm:px-4 py-5 bg-white">
      {/* Section Header & Breadcrumb */}
      <div className="pb-4 border-b border-neutral-200 space-y-2.5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D63D8] hover:text-black cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.backHome}</span>
        </button>

        <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#111111] tracking-tight leading-tight">
          {t.sectionPrefix}{' '}
          <span className="font-light text-neutral-400 mx-0.5">|</span> {title}
        </h1>

        {subtitle && <p className="text-xs sm:text-sm text-neutral-600">{subtitle}</p>}

        {/* Sub-topic filter tabs */}
        {navConfig && navConfig.subTopics.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <button
              type="button"
              onClick={() => onSelectSubTopic(null)}
              className={`px-3 py-1.5 rounded-[3px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                !activeSubTopic
                  ? 'bg-[#0E4D92] text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              All
            </button>
            {navConfig.subTopics.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => onSelectSubTopic(sub)}
                className={`px-3 py-1.5 rounded-[3px] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  activeSubTopic === sub
                    ? 'bg-[#0E4D92] text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Feed matching U.S. News Horizontal Cards with VISIT badge */}
      {articles.length === 0 ? (
        <div className="py-16 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3 text-neutral-500">
            <SearchX className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-neutral-900">No matching stories found</h2>
          <p className="text-sm text-neutral-600 mt-1">
            Try clearing your search filter or returning to the main news desk.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-4 inline-flex items-center gap-2 rounded bg-[#1D63D8] hover:bg-[#1552B8] text-white font-bold text-xs px-4 py-2.5 cursor-pointer"
          >
            {t.backHome}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-neutral-200">
          {articles.map((article) => (
            <article
              key={article.id}
              onClick={() => onOpenArticle(article)}
              className="py-4 flex items-start gap-3.5 sm:gap-5 cursor-pointer group"
            >
              <div className="w-[124px] h-[88px] sm:w-[190px] sm:h-[122px] bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200/70">
                <ArticleVisual
                  image={article.image}
                  customImageUrl={article.customImageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={getArticleVisitUrl(article)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-block bg-[#1D63D8] hover:bg-[#1552B8] text-white text-[11px] font-extrabold uppercase tracking-wider px-2 py-[3px] rounded-[2px] leading-none cursor-pointer"
                    >
                      {t.visitBadge}
                    </a>
                    <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wide">
                      {article.category}
                      {article.subCategory ? ` · ${article.subCategory}` : ''}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-[16px] sm:text-[19px] font-bold text-[#111111] leading-[1.28] group-hover:text-[#1D63D8] transition-colors">
                    {article.title}
                  </h3>

                  <p className="mt-1 text-xs sm:text-[13.5px] text-neutral-600 leading-relaxed line-clamp-2">
                    {article.summary}
                  </p>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] sm:text-xs text-neutral-500 tabular-nums">
                  <span>{article.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.time}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1D63D8]">
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>{article.views}</span>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
