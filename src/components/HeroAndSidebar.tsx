import React from 'react';
import { Clock, Eye } from 'lucide-react';
import { getArticleVisitUrl, UI_STRINGS } from '../data/newsData';
import { LanguageCode, NewsArticle } from '../types/news';
import { ArticleVisual } from './BrandVisuals';

interface HeroAndSidebarProps {
  articles: NewsArticle[];
  language: LanguageCode;
  onOpenArticle: (article: NewsArticle) => void;
}

export function HeroAndSidebar({
  articles,
  language,
  onOpenArticle,
}: HeroAndSidebarProps) {
  const t = UI_STRINGS[language];

  if (articles.length === 0) {
    return null;
  }

  const leadArticle = articles[0];
  const feedArticles = articles.slice(1);

  return (
    <section className="max-w-[780px] mx-auto px-3 sm:px-4 pt-4 pb-6 bg-white">
      {/* SECTION HEADER: U.S. News | National News */}
      <div className="mb-3 pb-1 flex items-center justify-between gap-2">
        <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#111111] tracking-tight leading-tight">
          {t.sectionPrefix}{' '}
          <span className="font-light text-neutral-400 mx-0.5">|</span>{' '}
          {t.nationalNews}
        </h1>
      </div>

      {/* LEAD HERO STORY (#1: US NEWS) */}
      <article
        onClick={() => onOpenArticle(leadArticle)}
        className="pb-5 cursor-pointer group"
      >
        <div className="w-full aspect-[16/9] sm:aspect-[16/10] bg-neutral-100 overflow-hidden">
          <ArticleVisual
            image={leadArticle.image}
            customImageUrl={leadArticle.customImageUrl}
            alt={leadArticle.title}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]"
          />
        </div>

        <h2 className="mt-3 text-[21px] sm:text-[26px] font-extrabold text-[#111111] leading-[1.2] tracking-tight group-hover:text-[#1D63D8] transition-colors">
          {leadArticle.title}
        </h2>

        <p className="mt-2 text-[14.5px] sm:text-[15.5px] text-neutral-600 leading-relaxed line-clamp-2">
          {leadArticle.summary}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 tabular-nums">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
              <span>{leadArticle.time}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#1D63D8]">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{leadArticle.views}</span>
            </span>
          </div>

          <a
            href={getArticleVisitUrl(leadArticle)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-block bg-[#1D63D8] hover:bg-[#1552B8] text-white text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-[2px] cursor-pointer"
          >
            {t.visitBadge}
          </a>
        </div>
      </article>

      {/* HORIZONTAL STACKED FEED CARDS (MATCHING SCREENSHOT WITH "VISIT" BADGE & VIEWS) */}
      <div className="border-t border-neutral-200 divide-y divide-neutral-200">
        {feedArticles.map((article) => (
          <article
            key={article.id}
            onClick={() => onOpenArticle(article)}
            className="py-4 flex items-start gap-3.5 sm:gap-5 cursor-pointer group"
          >
            {/* Left Thumbnail */}
            <div className="w-[124px] h-[88px] sm:w-[190px] sm:h-[122px] bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200/70">
              <ArticleVisual
                image={article.image}
                customImageUrl={article.customImageUrl}
                alt={article.title}
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            {/* Right Content: Blue VISIT Badge + Headline + Summary + Views */}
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
    </section>
  );
}
