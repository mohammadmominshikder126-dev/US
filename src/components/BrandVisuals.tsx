import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { IMAGE_PATHS, SOCIAL_LINKS, US_FLAG_ASSET } from '../data/newsData';
import { ImageAssetKey } from '../types/news';

/**
 * Matches the reference screenshot header lockup:
 * [US black circle] + [U.S. News / UsNewstoday boxed navy emblem] + [US Flag]
 */
export function UsNewsHeaderLogo() {
  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2 select-none">
      {/* Black US Circle Badge */}
      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center font-extrabold text-[15px] sm:text-[17px] tracking-tighter shrink-0">
        US
      </div>

      {/* Boxed Navy Emblem */}
      <div className="border-[1.5px] border-[#0E4D92] bg-white px-1.5 py-0.5 flex flex-col justify-center leading-none shrink-0">
        <span className="text-[6.5px] sm:text-[7px] font-bold tracking-[0.14em] text-[#DC1E28] uppercase leading-none mb-[1px]">
          U.S. NEWS &amp; WORLD
        </span>
        <span className="text-[13px] sm:text-[15px] font-black tracking-tight text-[#0E4D92] leading-none">
          UsNewstoday
        </span>
      </div>

      {/* Crisp Official US Flag beside US Branding */}
      <div className="w-7 h-5 sm:w-8 sm:h-5 rounded-[2px] overflow-hidden border border-neutral-300 shadow-2xs shrink-0">
        <img
          src={US_FLAG_ASSET}
          alt="United States Flag"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}

/**
 * Dark-header variant used inside AdminPanel and LiveTVModal
 */
export function UsNewstodayLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`rounded-full bg-white text-[#0A0A0A] flex items-center justify-center font-black tracking-tighter shrink-0 ${
          size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base'
        }`}
      >
        US
      </div>
      <div
        className={`relative shrink-0 overflow-hidden rounded-[3px] border border-[#FFD000]/75 ${
          size === 'sm' ? 'w-9 h-6' : 'w-12 h-7'
        }`}
      >
        <img
          src={US_FLAG_ASSET}
          alt="United States Flag"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="leading-none">
        <div
          className={`text-white font-extrabold tracking-tight leading-none ${
            size === 'sm' ? 'text-base' : 'text-xl'
          }`}
        >
          UsNews<span className="text-[#FFD000]">today</span>
        </div>
        <div className="text-neutral-300 font-bold text-[10px] tracking-[0.18em] uppercase mt-1 leading-none">
          International News
        </div>
      </div>
    </div>
  );
}

/**
 * Compact circular YouTube & Facebook icons shown right beside the header logo
 */
export function SocialMediaBar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const iconBox =
    size === 'lg'
      ? 'w-9 h-9'
      : size === 'md'
      ? 'w-7 h-7 sm:w-8 sm:h-8'
      : 'w-6 h-6';

  const iconSvg = size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5 sm:w-4 sm:h-4';

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {/* YouTube Direct Link */}
      <a
        href={SOCIAL_LINKS.youtube}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Watch UsNewstoday on YouTube"
        title="YouTube"
        className={`${iconBox} rounded-full bg-[#FF0000] text-white flex items-center justify-center hover:brightness-110 transition-transform active:scale-95 shadow-xs`}
      >
        <svg viewBox="0 0 24 24" className={`${iconSvg} fill-current`}>
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81zM10 15.2V8.8l5.5 3.2L10 15.2z" />
        </svg>
      </a>

      {/* Facebook Direct Link */}
      <a
        href={SOCIAL_LINKS.facebook}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow UsNewstoday on Facebook"
        title="Facebook"
        className={`${iconBox} rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:brightness-110 transition-transform active:scale-95 shadow-xs`}
      >
        <svg viewBox="0 0 24 24" className={`${iconSvg} fill-current`}>
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      </a>
    </div>
  );
}

/**
 * Large YouTube & Facebook icons aligned side-by-side in a single row at the bottom
 */
export function BottomSocialRow({ heading }: { heading: string }) {
  return (
    <div className="w-full py-6 px-4 bg-[#F7F9FC] border-y border-neutral-200">
      <div className="max-w-[820px] mx-auto flex flex-col items-center gap-3.5 text-center">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E4D92]">
          {heading}
        </span>

        <div className="flex flex-row items-center justify-center gap-4 w-full max-w-md">
          <a
            href={SOCIAL_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-md bg-[#FF0000] hover:bg-[#d90000] text-white font-extrabold text-sm sm:text-base px-5 py-3.5 shadow-sm transition-transform active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current shrink-0">
              <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81zM10 15.2V8.8l5.5 3.2L10 15.2z" />
            </svg>
            <span>YouTube</span>
            <ExternalLink className="w-4 h-4 opacity-85 shrink-0" />
          </a>

          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2.5 rounded-md bg-[#1877F2] hover:bg-[#1465cf] text-white font-extrabold text-sm sm:text-base px-5 py-3.5 shadow-sm transition-transform active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current shrink-0">
              <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
            </svg>
            <span>Facebook</span>
            <ExternalLink className="w-4 h-4 opacity-85 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function ArticleVisual({
  image,
  customImageUrl,
  alt,
  className = 'w-full h-full object-cover',
}: {
  image: ImageAssetKey;
  customImageUrl?: string;
  alt: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  const isSafeImageUrl =
    typeof customImageUrl === 'string' &&
    (/^https?:\/\//i.test(customImageUrl.trim()) || customImageUrl.trim().startsWith('/'));

  if (isSafeImageUrl && !imgError) {
    return (
      <img
        src={customImageUrl!.trim()}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  const photoPath = IMAGE_PATHS[image];
  if (photoPath && !imgError) {
    return (
      <img
        src={photoPath}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  if (image === 'svg-market-chart') {
    return (
      <svg
        viewBox="0 0 320 200"
        className={className}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="mkt-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#021330" />
            <stop offset="100%" stopColor="#063175" />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#mkt-bg)" />
        <g stroke="#1E4E9E" strokeOpacity="0.45" strokeWidth="1">
          <line x1="0" y1="40" x2="320" y2="40" />
          <line x1="0" y1="80" x2="320" y2="80" />
          <line x1="0" y1="120" x2="320" y2="120" />
          <line x1="0" y1="160" x2="320" y2="160" />
          <line x1="60" y1="0" x2="60" y2="200" />
          <line x1="120" y1="0" x2="120" y2="200" />
          <line x1="180" y1="0" x2="180" y2="200" />
          <line x1="240" y1="0" x2="240" y2="200" />
        </g>
        <g>
          <line x1="30" y1="120" x2="30" y2="170" stroke="#EF4444" strokeWidth="2" />
          <rect x="24" y="132" width="12" height="26" fill="#EF4444" rx="1" />
          <line x1="58" y1="100" x2="58" y2="155" stroke="#22C55E" strokeWidth="2" />
          <rect x="52" y="112" width="12" height="28" fill="#22C55E" rx="1" />
          <line x1="86" y1="108" x2="86" y2="150" stroke="#EF4444" strokeWidth="2" />
          <rect x="80" y="116" width="12" height="22" fill="#EF4444" rx="1" />
          <line x1="114" y1="85" x2="114" y2="140" stroke="#22C55E" strokeWidth="2" />
          <rect x="108" y="95" width="12" height="32" fill="#22C55E" rx="1" />
          <line x1="142" y1="76" x2="142" y2="126" stroke="#22C55E" strokeWidth="2" />
          <rect x="136" y="84" width="12" height="30" fill="#22C55E" rx="1" />
          <line x1="170" y1="88" x2="170" y2="132" stroke="#EF4444" strokeWidth="2" />
          <rect x="164" y="96" width="12" height="24" fill="#EF4444" rx="1" />
          <line x1="198" y1="62" x2="198" y2="118" stroke="#22C55E" strokeWidth="2" />
          <rect x="192" y="72" width="12" height="32" fill="#22C55E" rx="1" />
          <line x1="226" y1="45" x2="226" y2="104" stroke="#22C55E" strokeWidth="2" />
          <rect x="220" y="54" width="12" height="36" fill="#22C55E" rx="1" />
          <line x1="254" y1="32" x2="254" y2="86" stroke="#22C55E" strokeWidth="2" />
          <rect x="248" y="40" width="12" height="34" fill="#22C55E" rx="1" />
          <line x1="282" y1="18" x2="282" y2="70" stroke="#4ADE80" strokeWidth="2" />
          <rect x="276" y="25" width="12" height="34" fill="#4ADE80" rx="1" />
        </g>
        <path
          d="M15 156 Q 90 130, 150 96 T 295 28"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="3.5"
        />
      </svg>
    );
  }

  if (image === 'svg-climate-globe') {
    return (
      <svg
        viewBox="0 0 320 200"
        className={className}
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="sky-cl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
          <radialGradient id="globe-glow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="60%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="url(#sky-cl)" />
        <path d="M0 200 L0 60 Q45 95 75 140 L110 200 Z" fill="#14532D" />
        <path d="M320 200 L320 55 Q270 90 245 140 L210 200 Z" fill="#15803D" />
        <ellipse cx="160" cy="195" rx="170" ry="30" fill="#166534" />
        <circle cx="160" cy="100" r="64" fill="url(#globe-glow)" stroke="#BAE6FD" strokeWidth="2.5" />
        <path
          d="M130 65 Q148 56 164 70 Q175 82 158 98 Q144 102 135 88 Z"
          fill="#22C55E"
          opacity="0.9"
        />
        <path
          d="M172 86 Q195 82 206 105 Q194 128 175 122 Q165 108 172 86 Z"
          fill="#4ADE80"
          opacity="0.88"
        />
        <path
          d="M122 108 Q145 112 152 136 Q135 146 118 130 Z"
          fill="#22C55E"
          opacity="0.88"
        />
      </svg>
    );
  }

  if (image === 'svg-copa-final') {
    return (
      <img
        src={IMAGE_PATHS['sports-argentina']}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-[center_18%]`}
      />
    );
  }

  const paletteMap: Record<string, string> = {
    'svg-science-lab': 'from-[#0F172A] via-[#1E3A8A] to-[#0E7490]',
    'svg-health-wellness': 'from-[#064E3B] via-[#047857] to-[#0F766E]',
    'svg-entertainment-stage': 'from-[#3B0764] via-[#6D28D9] to-[#BE185D]',
  };
  const grad = paletteMap[image] || 'from-[#111827] via-[#1E293B] to-[#0F172A]';

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${grad} flex items-center justify-center p-4 text-white/85`}
    >
      <div className="text-center">
        <div className="text-xs font-bold tracking-widest uppercase text-[#FFD000]">
          UsNewstoday
        </div>
        <div className="text-sm font-semibold mt-1 line-clamp-2">{alt}</div>
      </div>
    </div>
  );
}
