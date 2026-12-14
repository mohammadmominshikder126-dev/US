export type CategoryKey =
  | 'Home'
  | 'National News'
  | 'World'
  | 'Business'
  | 'Technology'
  | 'Science'
  | 'Health'
  | 'Sports'
  | 'Entertainment'
  | 'Opinion';

export type LanguageCode = 'en' | 'bn' | 'es' | 'fr' | 'ar' | 'hi';

export type ImageAssetKey =
  | 'hero-gaza'
  | 'business-economy'
  | 'tech-chatgpt'
  | 'sports-argentina'
  | 'us-flag'
  | 'zelensky-briefing'
  | 'nextearn-kevin'
  | 'nextearn-poster'
  | 'google-play-launch'
  | 'nextearn-app'
  | 'amancio-ortega'
  | 'us-flag-official'
  | 'svg-market-chart'
  | 'svg-climate-globe'
  | 'svg-copa-final'
  | 'svg-science-lab'
  | 'svg-health-wellness'
  | 'svg-entertainment-stage';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string[];
  category: Exclude<CategoryKey, 'Home'>;
  subCategory?: string;
  date: string;
  time: string;
  readTime: string;
  views: string;
  author: string;
  authorRole: string;
  image: ImageAssetKey;
  customImageUrl?: string;
  galleryImages?: { src: string; caption: string }[];
  sourceUrl?: string;
  isBreaking?: boolean;
  isFeaturedSlider?: boolean;
  isTopStory?: boolean;
  isSpotlightCard?: boolean;
  sectionTag?: 'today-dec13' | 'us-weekly' | 'inditex';
  inFocusTopic?: string;
}

export interface NavItemConfig {
  key: Exclude<CategoryKey, 'Home'>;
  label: string;
  subTopics: string[];
}

export interface VisitorStats {
  totalVisits: number;
  todayVisits: number;
  articleViews: number;
  lastVisitAt: string;
  onlineUsers?: number;
}
