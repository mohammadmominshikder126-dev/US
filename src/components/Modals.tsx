import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  Eye,
  Share2,
  User,
  X,
} from 'lucide-react';
import { getArticleVisitUrl, UI_STRINGS } from '../data/newsData';
import { LanguageCode, NewsArticle } from '../types/news';
import { ArticleVisual, BottomSocialRow } from './BrandVisuals';

export function ArticleDetailModal({
  article,
  relatedArticles,
  language,
  onClose,
  onSelectArticle,
}: {
  article: NewsArticle;
  relatedArticles: NewsArticle[];
  language: LanguageCode;
  onClose: () => void;
  onSelectArticle: (a: NewsArticle) => void;
}) {
  const [copied, setCopied] = useState(false);
  const t = UI_STRINGS[language];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-lg overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B162C] text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="w-1 h-4 bg-[#FFD000]" />
            <span className="text-[#FFD000] uppercase">{article.category}</span>
            {article.subCategory && (
              <>
                <span className="text-white/30">/</span>
                <span className="text-neutral-200">{article.subCategory}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded text-white cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? 'Link Copied' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="w-8 h-8 rounded bg-white/10 hover:bg-[#FFD000] hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="relative aspect-[16/9] bg-neutral-100 overflow-hidden">
            <ArticleVisual
              image={article.image}
              customImageUrl={article.customImageUrl}
              alt={article.title}
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <a
                href={getArticleVisitUrl(article)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-[#1D63D8] hover:bg-[#1552B8] text-white font-extrabold text-[11px] uppercase px-2.5 py-0.5 rounded-[2px]"
              >
                <span>{t.visitBadge}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              {article.isBreaking && (
                <span className="inline-block bg-[#FFD000] text-black font-extrabold text-[11px] uppercase px-2 py-0.5 rounded-[2px]">
                  Breaking News
                </span>
              )}
            </div>

            <h2
              id="article-modal-title"
              className="text-2xl sm:text-3xl font-extrabold text-[#111111] leading-tight"
            >
              {article.title}
            </h2>
            <p className="mt-2.5 text-base text-neutral-700 font-medium leading-relaxed">
              {article.summary}
            </p>

            <div className="mt-4 py-3 border-y border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-600">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#0E4D92] text-white flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900">{article.author}</span>
                  <span className="text-neutral-400 mx-1.5">·</span>
                  <span>{article.authorRole}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>{article.date}</span>
                <span>·</span>
                <span>{article.time}</span>
                <span>|</span>
                <span>{article.readTime}</span>
                <span>|</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#1D63D8]">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{article.views}</span>
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-4 text-[15px] sm:text-base text-neutral-800 leading-[1.8]">
              {article.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="mt-5">
              <a
                href={getArticleVisitUrl(article)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded bg-[#1D63D8] hover:bg-[#1552B8] text-white font-bold text-xs px-4 py-2.5"
              >
                <span>Visit Now</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Official Gallery Images for multi-photo stories */}
            {article.galleryImages && article.galleryImages.length > 0 && (
              <div className="mt-7 pt-5 border-t border-neutral-200">
                <h3 className="text-sm font-extrabold text-[#111111] flex items-center gap-2 mb-3">
                  <span className="w-1 h-4 bg-[#1D63D8]" />
                  <span>Official Press Gallery</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {article.galleryImages.map((img, idx) => (
                    <figure
                      key={idx}
                      className="rounded-md overflow-hidden border border-neutral-200 bg-neutral-50"
                    >
                      <div className="aspect-[16/10] bg-neutral-900 overflow-hidden">
                        <img
                          src={img.src}
                          alt={img.caption}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <figcaption className="px-3 py-2 text-[11.5px] font-semibold text-neutral-700">
                        {img.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}

            {/* Large YouTube & Facebook Row at Bottom of Full Article */}
            <div className="mt-7 -mx-5 sm:-mx-7">
              <BottomSocialRow heading={t.followChannels} />
            </div>

            {relatedArticles.length > 0 && (
              <div className="mt-6 pt-5 border-t border-neutral-200">
                <h3 className="text-sm font-extrabold text-[#111111] flex items-center gap-2 mb-3">
                  <span className="w-1 h-4 bg-[#1D63D8]" />
                  <span>Related Coverage</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedArticles.slice(0, 2).map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectArticle(rel)}
                      className="flex items-center gap-3 p-2 rounded border border-neutral-200 hover:border-[#1D63D8] text-left transition-colors cursor-pointer"
                    >
                      <div className="w-20 h-14 rounded overflow-hidden shrink-0 bg-neutral-100">
                        <ArticleVisual
                          image={rel.image}
                          customImageUrl={rel.customImageUrl}
                          alt={rel.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#1D63D8]">
                          {rel.category} · {rel.views}
                        </div>
                        <div className="text-xs font-bold text-neutral-900 line-clamp-2 leading-snug">
                          {rel.title}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
