import { LanguageCode, NavItemConfig, NewsArticle } from '../types/news';

export const SOCIAL_LINKS = {
  youtube: 'https://youtube.com/@timesnow?si=BlGZIzeNG6O-qZ6U',
  facebook: 'https://www.facebook.com/share/19ySJykvEE/',
};

export const VISIT_LINKS = {
  arsenal: 'https://youtu.be/uwP_SngAgT4?si=ALdqBVBXPvtjglgz',
  nextearn: 'https://nextearn.click/register?inviteCode=750510266',
  g20: 'https://g20.org/',
  zelensky:
    'https://amp.dw.com/en/as-trump-welcomes-russia-to-g20-zelenskyy-appeals-to-ukraines-allies/a-80212564',
  defaultPost:
    'https://www.foreignaffairs.com/most-recent?s=PGBZZ00ZN5&utm_source=google&utm_medium=cpc&utm_campaign=dsa_all&utm_term=PGBZZ00ZN5&gad_source=1&gad_campaignid=24357685356&gbraid=0AAAAAD7NbWl_jbw_VXb3ooAZVbSNdWBDq&gclid=Cj0KCQiAofnYBhCxARIsANRuMWuS6fvqgL94znCsTrgp2txarlqfiP5mjkEWEWuSyN-0_usODfxx1DgaAsXREALw_wcB',
};

export function getArticleVisitUrl(article: NewsArticle): string {
  if (article.sourceUrl && article.sourceUrl.trim()) {
    try {
      const parsed = new URL(article.sourceUrl.trim());
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      // fall through to mapped safe defaults
    }
  }
  const lowerTitle = article.title.toLowerCase();
  if (lowerTitle.includes('nextearn')) {
    return VISIT_LINKS.nextearn;
  }
  if (lowerTitle.includes('arsenal') && lowerTitle.includes('bournemouth')) {
    return VISIT_LINKS.arsenal;
  }
  if (lowerTitle.includes('g20 miami summit')) {
    return VISIT_LINKS.g20;
  }
  if (lowerTitle.includes('zelenskyy warns allies')) {
    return VISIT_LINKS.zelensky;
  }
  return VISIT_LINKS.defaultPost;
}

export const US_FLAG_ASSET = '/assets/aistudio/images_1__6a255971.png';

export const NEXTEARN_POSTER_ASSETS = {
  fullPoster: '/assets/aistudio/file_00000000475c82089ed27edbc0c16d37_e7450fa4.png',
  appScreen: '/assets/aistudio/Screenshot_20261214-050808_e382b8b7.jpg',
  amancioOrtega: '/assets/aistudio/images_2__d7a9b1c3.jpg',
  drumDaleKevin: '/assets/aistudio/IMG_20261214_040215_062_035861af.jpg',
  playStoreGraphic: '/assets/aistudio/images_1__7d4b6fb5.jpg',
};

export const IMAGE_PATHS: Record<string, string> = {
  'hero-gaza': '/src/assets/images/hero_middle_east_truce_1797201076131.jpg',
  'business-economy': '/src/assets/images/business_global_economy_1797201076834.jpg',
  'tech-chatgpt': '/src/assets/images/tech_ai_smartphone_1797201078149.jpg',
  'sports-argentina': '/src/assets/images/sports_argentina_champions_1797201078807.jpg',
  'us-flag': '/src/assets/images/top_story_us_flag_1797201078269.jpg',
  'zelensky-briefing': '/src/assets/images/top_story_diplomat_briefing_1797201078451.jpg',
  'nextearn-kevin': '/assets/aistudio/IMG_20261214_040215_062_035861af.jpg',
  'nextearn-poster': '/assets/aistudio/file_00000000475c82089ed27edbc0c16d37_e7450fa4.png',
  'google-play-launch': '/assets/aistudio/images_1__7d4b6fb5.jpg',
  'nextearn-app': '/assets/aistudio/Screenshot_20261214-050808_e382b8b7.jpg',
  'amancio-ortega': '/assets/aistudio/images_2__d7a9b1c3.jpg',
  'us-flag-official': '/assets/aistudio/images_1__6a255971.png',
};

export const NAV_ITEMS: NavItemConfig[] = [
  { key: 'National News', label: 'National News', subTopics: ['Washington', 'Congress', 'Economy', 'Policy'] },
  { key: 'World', label: 'World', subTopics: ['Middle East', 'Europe', 'Americas', 'Asia-Pacific'] },
  { key: 'Business', label: 'Business', subTopics: ['Global Markets', 'Inditex & Retail', 'Economy', 'Startups'] },
  { key: 'Technology', label: 'Technology', subTopics: ['Artificial Intelligence', 'Mobile Platforms', 'Consumer Tech'] },
  { key: 'Science', label: 'Science', subTopics: ['Climate', 'Space', 'Physics & Research'] },
  { key: 'Health', label: 'Health', subTopics: ['Public Health', 'Medical Tech', 'Wellness'] },
  { key: 'Sports', label: 'Sports', subTopics: ['Football', 'World Cup', 'Olympics', 'Tennis'] },
  { key: 'Entertainment', label: 'Entertainment', subTopics: ['Cinema', 'Music', 'Arts & Culture'] },
  { key: 'Opinion', label: 'Opinion', subTopics: ['Editorials', 'Global Affairs', 'Market Perspectives'] },
];

export const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English (US)', native: 'English' },
  { code: 'bn', label: 'Bangla', native: 'বাংলা' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

export const UI_STRINGS: Record<
  LanguageCode,
  {
    sectionPrefix: string;
    nationalNews: string;
    visitBadge: string;
    searchPlaceholder: string;
    worldClockLabel: string;
    followChannels: string;
    readMore: string;
    allStories: string;
    backHome: string;
  }
> = {
  en: {
    sectionPrefix: 'U.S. News',
    nationalNews: 'National News',
    visitBadge: 'VISIT',
    searchPlaceholder: 'Search U.S. & global news...',
    worldClockLabel: '24H World Clock',
    followChannels: 'Follow UsNewstoday Official Channels',
    readMore: 'Read Full Article',
    allStories: 'Latest News & Global Reports',
    backHome: 'Back to National News',
  },
  bn: {
    sectionPrefix: 'ইউ.এস. নিউজ',
    nationalNews: 'জাতীয় ও আন্তর্জাতিক সংবাদ',
    visitBadge: 'VISIT',
    searchPlaceholder: 'সংবাদ খুঁজুন...',
    worldClockLabel: '২৪ ঘণ্টা বিশ্ব ঘড়ি',
    followChannels: 'অফিশিয়াল ইউটিউব ও ফেসবুক চ্যানেল',
    readMore: 'বিস্তারিত পড়ুন',
    allStories: 'সর্বশেষ সংবাদ ও বৈশ্বিক প্রতিবেদন',
    backHome: 'হোমে ফিরে যান',
  },
  es: {
    sectionPrefix: 'U.S. News',
    nationalNews: 'Noticias Nacionales',
    visitBadge: 'VISIT',
    searchPlaceholder: 'Buscar noticias...',
    worldClockLabel: 'Reloj Mundial 24H',
    followChannels: 'Canales Oficiales de YouTube y Facebook',
    readMore: 'Leer Artículo Completo',
    allStories: 'Últimas Noticias y Reportes Globales',
    backHome: 'Volver a Portada',
  },
  fr: {
    sectionPrefix: 'U.S. News',
    nationalNews: 'Actualités Nationales',
    visitBadge: 'VISIT',
    searchPlaceholder: 'Rechercher des actualités...',
    worldClockLabel: 'Horloge Mondiale 24H',
    followChannels: 'Chaînes Officielles YouTube & Facebook',
    readMore: "Lire l'article complet",
    allStories: 'Dernières Actualités et Rapports',
    backHome: "Retour à l'accueil",
  },
  ar: {
    sectionPrefix: 'U.S. News',
    nationalNews: 'الأخبار الوطنية والعالمية',
    visitBadge: 'VISIT',
    searchPlaceholder: 'ابحث في الأخبار...',
    worldClockLabel: 'ساعة العالم ٢٤ ساعة',
    followChannels: 'القنوات الرسمية على يوتيوب وفيسبوك',
    readMore: 'اقرأ المقال كاملاً',
    allStories: 'أحدث الأخبار والتقارير العالمية',
    backHome: 'العودة إلى الرئيسية',
  },
  hi: {
    sectionPrefix: 'U.S. News',
    nationalNews: 'राष्ट्रीय और अंतर्राष्ट्रीय समाचार',
    visitBadge: 'VISIT',
    searchPlaceholder: 'समाचार खोजें...',
    worldClockLabel: '24 घंटे विश्व घड़ी',
    followChannels: 'आधिकारिक यूट्यूब और फेसबुक चैनल',
    readMore: 'पूरा लेख पढ़ें',
    allStories: 'ताज़ा समाचार और वैश्विक रिपोर्ट',
    backHome: 'होम पर वापस जाएं',
  },
};

export const WORLD_CLOCK_ZONES = [
  { code: 'NYC', city: 'New York', tz: 'America/New_York' },
  { code: 'LON', city: 'London', tz: 'Europe/London' },
  { code: 'MAD', city: 'Madrid', tz: 'Europe/Madrid' },
  { code: 'DHK', city: 'Dhaka', tz: 'Asia/Dhaka' },
  { code: 'TYO', city: 'Tokyo', tz: 'Asia/Tokyo' },
];

export const INITIAL_ARTICLES: NewsArticle[] = [
  // ================= LEAD HERO #1: TOP US NEWS =================
  {
    id: 'top-1-us-news',
    title: 'US Congress passes stopgap bill, averting government shutdown through March 2027',
    summary:
      'President Donald Trump signed a short-term spending bill funding federal agencies through March 19, 2027, ahead of the midnight deadline...',
    content: [
      'WASHINGTON — President Donald Trump signed a short-term stopgap spending bill passed by the United States Congress, successfully averting a federal government shutdown just ahead of the midnight funding deadline.',
      'The legislation maintains funding levels for federal departments and essential public services through March 19, 2027, pushing broader budget negotiations into early next year.',
      'Meanwhile in Washington, a U.S. district judge issued a preliminary injunction halting administration plans to close East Potomac Park Golf Links for multi-year renovations.',
    ],
    category: 'National News',
    subCategory: 'Washington',
    date: 'Dec 13, 2026',
    time: '5 hours ago',
    readTime: '3 min read',
    views: '2.4M Views',
    author: 'Claire Bennett',
    authorRole: 'Washington Bureau Chief',
    image: 'us-flag',
    isBreaking: true,
    isFeaturedSlider: true,
    isTopStory: true,
    sectionTag: 'us-weekly',
  },

  // ================= FEED #2: FOOTBALL MATCH NEWS =================
  {
    id: 'top-3-football-news',
    title: 'Arsenal crush Bournemouth 4–1 to go 6 points clear as Real Madrid hit five past Osasuna',
    summary:
      'Martin Odegaard netted twice in London while Kylian Mbappé and Bernardo Silva fired Real Madrid to a commanding La Liga win on December 13.',
    content: [
      'LONDON / MADRID — Arsenal ended a four-match league winless run in emphatic fashion on December 13, 2026, defeating Bournemouth 4–1 at the Emirates Stadium to stretch their Premier League lead to six points.',
      'Captain Martin Odegaard scored twice—including his 50th goal for the club—while Kai Havertz and Bruno Guimarães added goals as title rivals Manchester City and Liverpool dropped points.',
      'In Spain, Real Madrid closed out their final home match of 2026 with a 5–0 thrashing of Osasuna at the Santiago Bernabéu, highlighted by Kylian Mbappé’s opener and Bernardo Silva’s first La Liga goal for the club.',
    ],
    category: 'Sports',
    subCategory: 'Football',
    date: 'Dec 13, 2026',
    time: '3 hours ago',
    readTime: '3 min read',
    views: '2.5M Views',
    author: 'Lucas Fernandez',
    authorRole: 'Chief Football Correspondent',
    image: 'sports-argentina',
    sourceUrl: VISIT_LINKS.arsenal,
    isTopStory: true,
    isSpotlightCard: true,
    sectionTag: 'today-dec13',
  },

  // ================= FEED #3: NEXTEARN & GOOGLE PLAY STORE LAUNCH DATE =================
  {
    id: 'top-4-nextearn-google-play-launch',
    title:
      'NEXTEARN Official Google Play Store Launch Confirmed for December 20, 2026 Through 2030 Roadmap',
    summary:
      'After signing its Google Play Store distribution pact on December 13, 2026, NEXTEARN will officially go live on Google Play on December 20, 2026.',
    content: [
      'SAN FRANCISCO / NEW YORK — On December 13, 2026, the NEXTEARN platform signed a landmark agreement with the Google Play Store to bring its official mobile application to users worldwide.',
      'Confirmed Launch Date — December 20, 2026: NEXTEARN Founder and Owner Sir Drum Dale Kevin confirmed that the official NEXTEARN app will launch on Google Play Store on December 20, 2026.',
      'Long-Term Vision Through 2030: Leadership outlined a comprehensive multi-year roadmap ensuring uninterrupted platform operations and global member services through 2030.',
      'Members will be able to download and access the verified mobile experience directly via Google Play starting December 20, 2026.',
      'NEXTEARN — Grow Together, Earn Together.',
    ],
    category: 'Technology',
    subCategory: 'Mobile Platforms',
    date: 'Dec 13, 2026',
    time: '3 hours ago',
    readTime: '2 min read',
    views: '44K Views',
    author: 'NEXTEARN Tech Desk',
    authorRole: 'Platform Release Bulletin',
    image: 'google-play-launch',
    galleryImages: [
      {
        src: NEXTEARN_POSTER_ASSETS.playStoreGraphic,
        caption: 'Google Play Store Official Entry — December 20, 2026',
      },
      {
        src: NEXTEARN_POSTER_ASSETS.appScreen,
        caption: 'NEXTEARN App Interface (nextearn.click)',
      },
    ],
    sourceUrl: VISIT_LINKS.nextearn,
    isTopStory: true,
    inFocusTopic: 'Digital Innovation',
  },

  // ================= FEED #4: NEXTEARN EXECUTIVE ANNOUNCEMENT =================
  {
    id: 'hero-nextearn-official-announcement',
    title:
      'NEXTEARN Signs Google Play Store Deal; Official Launch Set for Dec 20 and INDITEX Meeting Dec 26',
    summary:
      'On December 13, 2026, NEXTEARN finalized an official Google Play Store agreement alongside plans for a December 26 executive summit with INDITEX.',
    content: [
      'NEW YORK — On December 13, 2026, the NEXTEARN platform officially entered into a formal distribution agreement with the Google Play Store.',
      'Official Google Play Store Launch: NEXTEARN Founder and Owner Sir Drum Dale Kevin announced that NEXTEARN will officially debut on the Google Play Store on December 20, 2026, with platform operations planned through 2030.',
      'High-Level Meeting with Global Giant INDITEX: NEXTEARN Managing Director Sir Peter Jacob announced that a strategic meeting with INDITEX is scheduled for December 26, 2026, expected to be attended by INDITEX CEO Sir Amancio Ortega and Sir Drum Dale Kevin.',
      'NEXTEARN — Grow Together, Earn Together.',
    ],
    category: 'Business',
    subCategory: 'Global Markets',
    date: 'Dec 13, 2026',
    time: '2 hours ago',
    readTime: '3 min read',
    views: '51K Views',
    author: 'UsNewstoday Special Desk',
    authorRole: 'Executive Announcement',
    image: 'nextearn-kevin',
    galleryImages: [
      {
        src: NEXTEARN_POSTER_ASSETS.fullPoster,
        caption: 'NEXTEARN Official Poster — Google Play Store & INDITEX Meeting',
      },
      {
        src: NEXTEARN_POSTER_ASSETS.appScreen,
        caption: 'NEXTEARN Official Mobile Platform (nextearn.click)',
      },
    ],
    sourceUrl: VISIT_LINKS.nextearn,
    isBreaking: true,
    inFocusTopic: 'Global Economy',
  },

  // ================= TODAY'S GOOGLE NEWS (DEC 13, 2026) =================
  {
    id: 'top-5-g20-trump-xi',
    title: 'G20 Miami Summit: World leaders gather as Trump and Xi Jinping prepare key trade talks',
    summary:
      'Leaders convene at Doral, Florida on December 13 with bilateral US-China talks on tariffs, semiconductors, and global markets topping the agenda.',
    content: [
      'MIAMI — World leaders are arriving in Doral, Florida on December 13, 2026 ahead of the G20 Leaders’ Summit hosted by President Donald Trump.',
      'Global investors and diplomatic delegations are watching closely for a scheduled bilateral meeting between President Trump and Chinese President Xi Jinping focused on tariff frameworks and semiconductor supply chains.',
      'White House officials indicated the summit agenda emphasizes core economic growth, energy corridors, and financial market stability.',
    ],
    category: 'National News',
    subCategory: 'Americas',
    date: 'Dec 13, 2026',
    time: '2 hours ago',
    readTime: '3 min read',
    views: '1.8M Views',
    author: 'Sarah Jenkins',
    authorRole: 'Diplomatic Editor',
    image: 'us-flag-official',
    sourceUrl: VISIT_LINKS.g20,
    isTopStory: true,
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-3-palace-manutd',
    title: 'Crystal Palace defeat Manchester United 2–1 behind Jean-Philippe Mateta brace',
    summary:
      'Jean-Philippe Mateta struck twice to hand Mauricio Pochettino’s Manchester United another damaging Premier League defeat on December 13.',
    content: [
      'LONDON — Crystal Palace claimed a statement 2–1 home victory over Manchester United on Sunday, December 13, 2026, powered by a clinical brace from striker Jean-Philippe Mateta.',
      'Bryan Mbeumo pulled a late goal back for United, but Palace’s disciplined back line held firm in stoppage time to secure all three points at Selhurst Park.',
    ],
    category: 'Sports',
    subCategory: 'Football',
    date: 'Dec 13, 2026',
    time: '3 hours ago',
    readTime: '2 min read',
    views: '1.4M Views',
    author: 'Liam O’Connor',
    authorRole: 'Premier League Desk',
    image: 'svg-copa-final',
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-4-sundowns-psg',
    title: 'Mamelodi Sundowns beat Palmeiras on penalties to reach FIFA Intercontinental Cup final vs PSG',
    summary:
      'South African champions win a dramatic 5–4 shootout on December 13 to set up a title clash against Paris Saint-Germain.',
    content: [
      'DOHA — South African powerhouse Mamelodi Sundowns stunned Brazilian giants Palmeiras 5–4 in a tense penalty shootout on December 13, 2026, booking their place in the FIFA Intercontinental Cup final.',
      'Sundowns will now face defending tournament holders Paris Saint-Germain (PSG) in what promises to be a landmark showdown.',
    ],
    category: 'Sports',
    subCategory: 'World Cup',
    date: 'Dec 13, 2026',
    time: '4 hours ago',
    readTime: '2 min read',
    views: '1.1M Views',
    author: 'Mateo Silva',
    authorRole: 'International Football Desk',
    image: 'sports-argentina',
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-5-harry-kane-spoty',
    title: 'Harry Kane wins 2026 BBC Sports Personality of the Year after record England milestone',
    summary:
      'England captain Harry Kane added the prestigious 2026 SPOTY trophy on December 13 after becoming England men’s all-time appearance leader.',
    content: [
      'MANCHESTER — England captain Harry Kane was crowned the 2026 BBC Sports Personality of the Year on December 13, capping an extraordinary calendar year in which he became England men’s all-time record appearance maker.',
      'Kane thanked teammates, coaches, and supporters across Europe as he prepares for another decisive spring campaign.',
    ],
    category: 'Sports',
    subCategory: 'Football',
    date: 'Dec 13, 2026',
    time: '4 hours ago',
    readTime: '2 min read',
    views: '1.3M Views',
    author: 'Claire Bennett',
    authorRole: 'UK Sports Desk',
    image: 'sports-argentina',
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-6-zelensky-grid',
    title: 'Zelenskyy warns allies against normalizing Russia ties as strikes hit Ukraine power grid',
    summary:
      'On December 13, President Volodymyr Zelenskyy urged sustained Western pressure while Washington pressed for negotiated peace talks.',
    content: [
      'KYIV — President Volodymyr Zelenskyy warned international partners on December 13, 2026 against welcoming Russia back into global diplomatic forums while overnight aerial strikes continue targeting Ukraine’s electricity grid.',
      'At the same time, officials in Washington reiterated calls for both sides to pursue a structured diplomatic settlement to end the nearly five-year war.',
    ],
    category: 'World',
    subCategory: 'Europe',
    date: 'Dec 13, 2026',
    time: '5 hours ago',
    readTime: '3 min read',
    views: '1.6M Views',
    author: 'Dmytro Kovalenko',
    authorRole: 'Eastern Europe Correspondent',
    image: 'zelensky-briefing',
    sourceUrl: VISIT_LINKS.zelensky,
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-7-nato-uk-spending',
    title: 'Britain lobbies NATO allies to broaden official defense spending rules',
    summary:
      'New proposals reported December 13 would expand NATO spending definitions to include cyber resilience and strategic infrastructure.',
    content: [
      'LONDON — The United Kingdom is actively lobbying NATO member states to update and broaden the alliance’s official defense spending accounting framework, according to financial reports published December 13.',
      'British officials argue modern deterrence requires counting cyber defense, undersea cable protection, and industrial readiness alongside traditional hardware.',
    ],
    category: 'World',
    subCategory: 'Europe',
    date: 'Dec 13, 2026',
    time: '5 hours ago',
    readTime: '3 min read',
    views: '940K Views',
    author: 'Elena Rostova',
    authorRole: 'European Policy Desk',
    image: 'zelensky-briefing',
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-8-us-semiconductors-nvidia',
    title: 'Proposed US semiconductor oversight bill sparks friction with Europe, Japan, and Netherlands',
    summary:
      'Legislation tied to US chip export inquiries drew pushback from allied tech hubs on December 13 over extraterritorial compliance rules.',
    content: [
      'WASHINGTON / BRUSSELS — Proposed American legislation aimed at tightening oversight on non-U.S. semiconductor equipment makers following federal probes into Nvidia supply routes sparked diplomatic friction on December 13.',
      'Trade officials in the Netherlands, Japan, and the European Union cautioned against unilateral extraterritorial rules on advanced lithography and fabrication.',
    ],
    category: 'Technology',
    subCategory: 'Consumer Tech',
    date: 'Dec 13, 2026',
    time: '6 hours ago',
    readTime: '3 min read',
    views: '1.2M Views',
    author: 'Marcus Vance',
    authorRole: 'Tech Policy Editor',
    image: 'tech-chatgpt',
    isSpotlightCard: true,
    sectionTag: 'today-dec13',
    inFocusTopic: 'Digital Innovation',
  },
  {
    id: 'dec13-9-ai-datacenter-pushback',
    title: 'AI hyperscale data center expansion faces growing local zoning and power grid pushback',
    summary:
      'Communities across North America and Europe debate electricity demand and water usage as tech giants race to expand AI compute.',
    content: [
      'SAN FRANCISCO — The physical footprint of artificial intelligence took center stage on December 13 as municipal planners and utility boards pushed back against several proposed gigawatt-scale AI data center campuses.',
      'Industry leaders pledged new investments in dedicated clean-energy generation and closed-loop cooling systems to win local approval.',
    ],
    category: 'Technology',
    subCategory: 'Artificial Intelligence',
    date: 'Dec 13, 2026',
    time: '6 hours ago',
    readTime: '3 min read',
    views: '1.05M Views',
    author: 'Nadia Patel',
    authorRole: 'AI Infrastructure Reporter',
    image: 'tech-chatgpt',
    sectionTag: 'today-dec13',
    inFocusTopic: 'Digital Innovation',
  },
  {
    id: 'dec13-10-maralago-mideast',
    title: 'Israeli delegation prepares high-level Mar-a-Lago talks with US officials',
    summary:
      'Middle East security coordination and regional ceasefire proposals lead high-level diplomatic briefings reported December 13.',
    content: [
      'PALM BEACH, Fla. — Israeli officials are scheduled to hold high-level consultations with U.S. representatives at Mar-a-Lago following a week of heightened regional escalations and domestic political debate.',
      'Diplomats indicated discussions will center on border security guarantees, humanitarian corridors, and broader regional de-escalation.',
    ],
    category: 'World',
    subCategory: 'Middle East',
    date: 'Dec 13, 2026',
    time: '7 hours ago',
    readTime: '3 min read',
    views: '1.5M Views',
    author: 'Tariq Al-Mansoor',
    authorRole: 'Middle East Bureau',
    image: 'hero-gaza',
    sectionTag: 'today-dec13',
    inFocusTopic: 'Middle East Crisis',
  },
  {
    id: 'dec13-11-hokkaido-security',
    title: 'Tokyo heightens coastal monitoring following North Korean drills near Hokkaido',
    summary:
      'Japanese defense officials issued fresh regional security alerts on December 13 after maritime activity in the Sea of Japan.',
    content: [
      'TOKYO — Japan’s defense ministry stepped up air and maritime surveillance on December 13, 2026 following North Korean military positioning near Hokkaido.',
      'Regional partners in Seoul and Washington reiterated joint deterrence commitments while monitoring diplomatic channels.',
    ],
    category: 'World',
    subCategory: 'Asia-Pacific',
    date: 'Dec 13, 2026',
    time: '7 hours ago',
    readTime: '2 min read',
    views: '880K Views',
    author: 'Kenji Takahashi',
    authorRole: 'East Asia Correspondent',
    image: 'us-flag',
    sectionTag: 'today-dec13',
  },
  {
    id: 'dec13-12-mideast-drone-intercepts',
    title: 'Regional air defenses intercept drone activity near key Middle East corridors',
    summary:
      'Security forces reported localized aerial intercepts on December 13 as maritime shipping monitors track Gulf transit routes.',
    content: [
      'DOHA — Regional air defense units intercepted several unmanned aerial vehicles near energy and shipping corridors on December 13, according to official defense bulletins.',
      'Maritime insurers confirmed commercial shipping lanes remained operational under heightened naval escort.',
    ],
    category: 'World',
    subCategory: 'Middle East',
    date: 'Dec 13, 2026',
    time: '8 hours ago',
    readTime: '2 min read',
    views: '910K Views',
    author: 'Tariq Al-Mansoor',
    authorRole: 'Middle East Bureau',
    image: 'hero-gaza',
    sectionTag: 'today-dec13',
    inFocusTopic: 'Middle East Crisis',
  },

  // ================= US PAST-WEEK STORIES =================
  {
    id: 'us-week-2-fed-rate-hike',
    title: 'Federal Reserve votes 12–0 to raise benchmark interest rate to 4%–4.25%',
    summary:
      'Citing robust capital investment and persistent inflation pressures, the FOMC unanimously raised the federal funds rate by a quarter point.',
    content: [
      'WASHINGTON — The Federal Open Market Committee (FOMC) voted unanimously 12–0 to raise the benchmark federal funds rate by 25 basis points, setting the new target range at 4.00% to 4.25%.',
      'In its official policy statement, the central bank pointed to resilient U.S. economic expansion, surging corporate capital expenditure, and inflation readings that remain above the committee’s long-run goal.',
      'Washington regulators and major U.S. banks also clashed over proposed consumer credit card interest rate caps.',
    ],
    category: 'National News',
    subCategory: 'Economy',
    date: 'Dec 11, 2026',
    time: '2 days ago',
    readTime: '3 min read',
    views: '1.7M Views',
    author: 'David Chen',
    authorRole: 'US Federal Reserve Correspondent',
    image: 'svg-market-chart',
    isSpotlightCard: true,
    sectionTag: 'us-weekly',
    inFocusTopic: 'Global Economy',
  },
  {
    id: 'us-week-3-vance-ai-economy',
    title: 'Vice President JD Vance warns Fortune 100 CEOs on AI gains and wealth inequality',
    summary:
      'Addressing corporate leaders in Doral, Florida, Vance urged businesses to share AI-driven productivity growth broadly with American workers.',
    content: [
      'DORAL, Fla. — Speaking before Fortune 100 chief executives at the Business Roundtable in Doral, Vice President JD Vance delivered a blunt warning that widening economic inequality could destabilize domestic consensus if artificial intelligence productivity gains are not shared with workers.',
      'Vance argued that rapid automation across logistics, finance, and white-collar operations must translate into rising real household wages.',
    ],
    category: 'National News',
    subCategory: 'Policy',
    date: 'Dec 10, 2026',
    time: '3 days ago',
    readTime: '3 min read',
    views: '1.4M Views',
    author: 'Marcus Vance',
    authorRole: 'National Political & Tech Desk',
    image: 'tech-chatgpt',
    sectionTag: 'us-weekly',
    inFocusTopic: 'Digital Innovation',
  },
  {
    id: 'us-week-4-g20-venezuela',
    title: 'Lawmakers review $500M US Treasury cash shipments to Venezuela ahead of Florida G20',
    summary:
      'Congress opens oversight inquiries after reports detailed physical currency pallets flown to Caracas from U.S. custody oil sales.',
    content: [
      'WASHINGTON — Congressional oversight committees opened inquiries this past week after disclosures revealed the U.S. government flew more than half a billion dollars in physical cash pallets to Venezuela’s central bank between July and September from U.S. Treasury custody oil revenues.',
      'Lawmakers requested a full accounting ahead of President Donald Trump hosting world leaders at the G20 Leaders’ Summit in Doral, Florida.',
    ],
    category: 'National News',
    subCategory: 'Washington',
    date: 'Dec 09, 2026',
    time: '4 days ago',
    readTime: '4 min read',
    views: '1.1M Views',
    author: 'Sarah Jenkins',
    authorRole: 'Foreign Policy Desk',
    image: 'us-flag-official',
    sectionTag: 'us-weekly',
  },

  // ================= 4 INDITEX NEWS POSTS =================
  {
    id: 'inditex-1-nine-month-sales',
    title: 'Inditex surpasses €30.53B in nine-month sales as net profit jumps 7.8% to €4.98B',
    summary:
      'Zara parent company Inditex delivered record nine-month fiscal 2026 revenues driven by strong physical flagship and digital demand.',
    content: [
      'ARTEIXO, Spain — Inditex, the global fashion giant behind Zara, Massimo Dutti, Pull&Bear, and Bershka, reported record-breaking financial results for the first nine months of fiscal 2026 (February 1 to October 31).',
      'Total sales climbed 8.4% year-on-year to reach €30.53 billion—marking the first time the Spanish retail leader has crossed the €30 billion milestone inside a nine-month period—while net profit rose 7.8% to €4.98 billion.',
      'Analysts noted sustained demand across Europe, the Americas, and Asia, building directly on fiscal 2025 when annual profits cleared €6 billion for the first time on nearly €39.9 billion in revenue.',
    ],
    category: 'Business',
    subCategory: 'Inditex & Retail',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '1.9M Views',
    author: 'Elena Rostova',
    authorRole: 'European Markets Editor',
    image: 'amancio-ortega',
    sectionTag: 'inditex',
    inFocusTopic: 'Global Economy',
  },
  {
    id: 'inditex-2-ortega-richest',
    title: 'Inditex founder Amancio Ortega climbs to $135B net worth, becoming Europe’s richest person',
    summary:
      'Surging Inditex shares lifted founder Amancio Ortega past LVMH chairman Bernard Arnault atop European wealth rankings.',
    content: [
      'MADRID — Driven by Inditex’s surging equity valuation and record retail profitability, company founder Amancio Ortega saw his net worth climb to approximately $135 billion.',
      'The milestone propelled Ortega past LVMH chairman Bernard Arnault to become Europe’s richest individual, underscoring investor confidence in Inditex’s integrated supply-chain model.',
      'Ortega holds roughly 59% of Inditex shares through his family investment office Pontegadea.',
    ],
    category: 'Business',
    subCategory: 'Inditex & Retail',
    date: 'Dec 11, 2026',
    time: '2 days ago',
    readTime: '3 min read',
    views: '1.5M Views',
    author: 'Sophia Lindqvist',
    authorRole: 'Global Wealth & Corporate Desk',
    image: 'amancio-ortega',
    sectionTag: 'inditex',
  },
  {
    id: 'inditex-3-flagship-strategy',
    title: 'Inditex accelerates flagship retail strategy, growing global selling space by 5%',
    summary:
      'CEO Óscar García-Maceiras prioritizes expansive high-tech Zara flagships in global capitals while consolidating smaller shops.',
    content: [
      'SEOUL / MADRID — Under Chief Executive Officer Óscar García-Maceiras, Inditex is continuing a disciplined global retail transformation: closing smaller, lower-traffic storefronts while opening landmark multi-story flagship destinations.',
      'Recent flagship launches in Seoul and major European fashion capitals feature automated RFID checkout zones and expanded boutique sections.',
      'Total commercial selling square footage continues expanding at roughly 5% annually.',
    ],
    category: 'Business',
    subCategory: 'Inditex & Retail',
    date: 'Dec 10, 2026',
    time: '3 days ago',
    readTime: '3 min read',
    views: '980K Views',
    author: 'Camille Laurent',
    authorRole: 'Retail & Fashion Business',
    image: 'business-economy',
    sectionTag: 'inditex',
  },
  {
    id: 'inditex-4-dividends-marta-ortega',
    title: 'Amancio Ortega collects €3.23B dividend as Marta Ortega steers Inditex luxury elevation',
    summary:
      'Annual shareholder payouts fuel Pontegadea investments while Chair Marta Ortega Pérez champions sustainability and brand positioning.',
    content: [
      'LA CORUÑA — Inditex founder Amancio Ortega collected €3.23 billion in total annual dividends this year following final payout installments from the Spanish apparel group.',
      'Through Pontegadea, those dividends continue funding trophy commercial properties across North America and Europe alongside clean-energy grid assets.',
      'Meanwhile, Board Chair Marta Ortega Pérez continues guiding Zara’s upscale editorial collaborations and sustainable textile sourcing targets.',
    ],
    category: 'Business',
    subCategory: 'Inditex & Retail',
    date: 'Dec 08, 2026',
    time: '5 days ago',
    readTime: '3 min read',
    views: '860K Views',
    author: 'Mateo Silva',
    authorRole: 'Iberian Business Correspondent',
    image: 'amancio-ortega',
    sectionTag: 'inditex',
  },

  // ================= ADDITIONAL CATEGORIES =================
  {
    id: 'science-fusion-milestone',
    title: 'Clean fusion researchers achieve record plasma stability window',
    summary:
      'International magnetic confinement lab sustains net energy gain for over twelve minutes in landmark test.',
    content: [
      'CADARACHE — Physicists announced a pivotal step toward commercial carbon-free fusion energy after superconducting magnets held ultra-hot plasma steady for a record duration.',
    ],
    category: 'Science',
    subCategory: 'Physics & Research',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '4 min read',
    views: '700K Views',
    author: 'Dr. Henrik Solberg',
    authorRole: 'Science Desk',
    image: 'svg-science-lab',
    inFocusTopic: 'Climate Change',
  },
  {
    id: 'health-preventive-care',
    title: 'Wearable biosensors transform early cardiovascular screening',
    summary:
      'Clinical trials across 18 hospitals show continuous passive monitoring cuts emergency cardiac admissions by a third.',
    content: [
      'BOSTON — A multi-center medical study demonstrates how next-generation wearable sensors detect subtle arterial rhythm anomalies weeks before clinical symptoms appear.',
    ],
    category: 'Health',
    subCategory: 'Medical Tech',
    date: 'Dec 11, 2026',
    time: '2 days ago',
    readTime: '3 min read',
    views: '640K Views',
    author: 'Dr. Priya Nair',
    authorRole: 'Health & Medicine Editor',
    image: 'svg-health-wellness',
    inFocusTopic: 'Health & Wellness',
  },
  {
    id: 'entertainment-global-cinema',
    title: 'International co-productions sweep winter box office records',
    summary:
      'Multilingual theatrical releases draw packed audiences across Asia, Europe, and Latin America.',
    content: [
      'LONDON — Cinema operators reported their strongest December attendance in five years, propelled by ambitious cross-border co-productions premiering simultaneously in 40 languages.',
    ],
    category: 'Entertainment',
    subCategory: 'Cinema',
    date: 'Dec 10, 2026',
    time: '3 days ago',
    readTime: '2 min read',
    views: '890K Views',
    author: 'Camille Laurent',
    authorRole: 'Arts & Culture Correspondent',
    image: 'svg-entertainment-stage',
  },
  {
    id: 'opinion-inclusive-growth',
    title: 'Why financial literacy is the cornerstone of resilient economies',
    summary:
      'Empowering everyday savers with transparent market tools creates stronger communities and steadier long-term growth.',
    content: [
      'OPINION — Across rapidly digitizing economies, access to clear, trustworthy financial journalism matters more than ever.',
    ],
    category: 'Opinion',
    subCategory: 'Market Perspectives',
    date: 'Dec 09, 2026',
    time: '4 days ago',
    readTime: '5 min read',
    views: '710K Views',
    author: 'Farhan Rahman',
    authorRole: 'Editorial Board',
    image: 'business-economy',
    inFocusTopic: 'Global Economy',
  },

  // ================= DECEMBER 12, 2026 GOOGLE NEWS (BOTTOM SECTION) =================
  {
    id: 'dec12-1-serbia-factory-blasts',
    title: 'Deadly explosions tear through Prva Iskra explosives factory near Belgrade, injuring over 1,700',
    summary:
      'Emergency crews evacuated nearby neighborhoods in Barič after massive industrial blasts registered on local seismographs on December 12.',
    content: [
      'BELGRADE — A series of powerful explosions ripped through the Prva Iskra explosives plant in Barič near Belgrade on December 12, 2026, leaving more than a dozen people dead and over 1,700 injured.',
      'Emergency teams established a wide evacuation perimeter due to fears of secondary detonations while investigators launched a full probe into the cause of the disaster.',
    ],
    category: 'World',
    subCategory: 'Europe',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '1.8M Views',
    author: 'Elena Rostova',
    authorRole: 'European Desk',
    image: 'hero-gaza',
  },
  {
    id: 'dec12-2-belgium-government-collapse',
    title: 'Belgian government collapses as PM Bart De Wever resigns amid €10B budget deadlock',
    summary:
      'Coalition talks broke down in Brussels on December 12 after weeks of impasse over Belgium’s contentious €10 billion fiscal package.',
    content: [
      'BRUSSELS — Prime Minister Bart De Wever tendered his resignation on December 12, 2026 after coalition partners failed to bridge deep divisions over a €10 billion ($11 billion) national budget proposal.',
      'Political leaders warned of heightened market uncertainty as Belgium enters emergency caretaker consultations.',
    ],
    category: 'World',
    subCategory: 'Europe',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '1.3M Views',
    author: 'Camille Laurent',
    authorRole: 'Brussels Correspondent',
    image: 'zelensky-briefing',
  },
  {
    id: 'dec12-3-maryland-cyber-emergency',
    title: 'Maryland declares state of emergency after wave of cyberattacks targets public agencies',
    summary:
      'State cybersecurity teams activated emergency response protocols on December 12 following coordinated disruptions to municipal and state networks.',
    content: [
      'ANNAPOLIS, Md. — Maryland officials declared a formal state of emergency on December 12, 2026 after a series of coordinated cyberattacks hit state and local public agencies.',
      'Federal cyber defense specialists joined state responders to isolate affected infrastructure and restore critical citizen services.',
    ],
    category: 'National News',
    subCategory: 'Policy',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '1.5M Views',
    author: 'Marcus Vance',
    authorRole: 'National Security & Tech',
    image: 'tech-chatgpt',
  },
  {
    id: 'dec12-4-ukraine-holiday-ceasefire',
    title: 'Trump announces temporary Ukraine holiday ceasefire windows and 3,400-detainee prisoner swap',
    summary:
      'Following diplomatic calls on December 12, Kyiv welcomed potential pauses in fighting while urging stronger air defense deliveries.',
    content: [
      'WASHINGTON / KYIV — President Donald Trump announced on December 12, 2026 that Moscow agreed to temporary holiday ceasefire windows in Ukraine from December 31–January 2 and January 6–8 alongside a major 3,400-person prisoner exchange.',
      'Ukrainian President Volodymyr Zelenskyy signaled openness to humanitarian pauses while emphasizing that reliable air defense shields remain vital.',
    ],
    category: 'World',
    subCategory: 'Europe',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '2.1M Views',
    author: 'Sarah Jenkins',
    authorRole: 'Diplomatic Editor',
    image: 'zelensky-briefing',
  },
  {
    id: 'dec12-5-canada-india-trade-pact',
    title: 'Canada and India conclude bilateral agricultural trade pact removing tariffs on pulse exports',
    summary:
      'Ottawa and New Delhi finalized a major framework on December 12 allowing tariff-free quotas for Canadian lentils and yellow peas.',
    content: [
      'OTTAWA — Trade negotiators from Canada and India wrapped up an important bilateral commercial agreement on December 12, 2026, restoring tariff-free access up to agreed quotas for Canadian lentil and yellow pea growers.',
      'Prime Minister Mark Carney’s delegation highlighted the pact as a key pillar of broader supply-chain diversification.',
    ],
    category: 'Business',
    subCategory: 'Global Markets',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '960K Views',
    author: 'David Chen',
    authorRole: 'International Trade Desk',
    image: 'business-economy',
  },
  {
    id: 'dec12-6-global-ai-cyber-warnings',
    title: 'World leaders call for new global coalition against AI-accelerated infrastructure cyberattacks',
    summary:
      'Rising automated intrusions across global ports and logistics networks dominated cybersecurity talks on December 12.',
    content: [
      'TORONTO / GENEVA — International security chiefs warned on December 12 that AI-accelerated cyber intrusions are increasingly targeting shipping ports, power grids, and corporate supply chains.',
      'Canadian Prime Minister Mark Carney joined allied leaders calling for an international rapid-response body to defend critical digital infrastructure.',
    ],
    category: 'Technology',
    subCategory: 'Artificial Intelligence',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '1.2M Views',
    author: 'Nadia Patel',
    authorRole: 'Cybersecurity Reporter',
    image: 'tech-chatgpt',
  },
  {
    id: 'dec12-7-army-navy-game-127',
    title: 'President Trump joins 127th Army-Navy football game at MetLife Stadium for ceremonial coin toss',
    summary:
      'Service academy supporters packed MetLife Stadium on December 12 as President Trump presided over the traditional pre-game toss.',
    content: [
      'EAST RUTHERFORD, N.J. — President Donald Trump attended the 127th edition of the historic Army-Navy college football rivalry at MetLife Stadium on December 12, 2026, taking center field for the ceremonial coin toss.',
      'Stadium officials and broadcast footage also quickly debunked viral social media rumors claiming a stray football struck the president on the sidelines.',
    ],
    category: 'Sports',
    subCategory: 'Football',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '1.6M Views',
    author: 'Liam O’Connor',
    authorRole: 'US Sports Desk',
    image: 'us-flag-official',
  },
  {
    id: 'dec12-8-oil-prices-slide',
    title: 'Global oil prices dip to four-month lows amid shifting Middle East and House Iran votes',
    summary:
      'Energy benchmarks retreated on December 12 as traders weighed fresh supply projections and U.S. legislative developments.',
    content: [
      'NEW YORK / LONDON — International crude oil benchmarks slid to their lowest levels since August on December 12, 2026 as energy traders reacted to evolving geopolitical signals and U.S. House policy action regarding Iran.',
      'Lower wholesale fuel costs lifted airline and transportation stocks across major Wall Street indices.',
    ],
    category: 'Business',
    subCategory: 'Economy',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '890K Views',
    author: 'David Chen',
    authorRole: 'Energy & Markets Desk',
    image: 'svg-market-chart',
  },
  {
    id: 'dec12-9-us-copyright-ai-provision',
    title: 'US funding law sparks debate over presidential appointment of Copyright Office director',
    summary:
      'Legal scholars and AI industry groups examined a new federal provision signed December 12 affecting future copyright leadership.',
    content: [
      'WASHINGTON — Legal analysts and technology trade associations focused attention on a provision inside the newly signed federal funding bill on December 12 that grants the White House authority to appoint the director of the U.S. Copyright Office.',
      'Observers expect the change to play a major role in upcoming federal decisions surrounding artificial intelligence training data and fair use.',
    ],
    category: 'National News',
    subCategory: 'Congress',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '3 min read',
    views: '920K Views',
    author: 'Claire Bennett',
    authorRole: 'Washington Bureau Chief',
    image: 'us-flag',
  },
  {
    id: 'dec12-10-bwf-world-tour-finals',
    title: 'Chou Tien-chen faces Alwi Farhan in dramatic BWF World Tour Finals 2026 semi-finals in Hangzhou',
    summary:
      'Season-ending badminton action peaked on December 12 as top Asian stars clashed for spots in Sunday’s championship finals.',
    content: [
      'HANGZHOU — Badminton fans witnessed an electrifying semi-final slate at the 2026 BWF World Tour Finals on December 12, headlined by veteran star Chou Tien-chen squaring off against rising Indonesian talent Alwi Farhan.',
      'Packed crowds filled Hangzhou’s Olympic Sports Centre Gymnasium ahead of the title deciders.',
    ],
    category: 'Sports',
    subCategory: 'Olympics',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '740K Views',
    author: 'Kenji Takahashi',
    authorRole: 'Asia Sports Correspondent',
    image: 'sports-argentina',
  },
  {
    id: 'dec12-11-state-dept-data-arrest',
    title: 'Former State Department appointee arrested over alleged theft of classified government data',
    summary:
      'Federal prosecutors unsealed charges on December 12 detailing unauthorized removal of sensitive diplomatic records.',
    content: [
      'WASHINGTON — Federal authorities arrested a former State Department appointee on December 12, 2026 on charges related to the alleged unauthorized removal and retention of classified U.S. government files.',
      'Justice Department officials stated an interagency review of internal digital access controls is already underway.',
    ],
    category: 'National News',
    subCategory: 'Washington',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '1.1M Views',
    author: 'Sarah Jenkins',
    authorRole: 'Washington Legal Desk',
    image: 'us-flag',
  },
  {
    id: 'dec12-12-japan-zoo-punch-tribute',
    title: 'Global fans mourn Punch, internet-famous Japanese zoo monkey celebrated worldwide',
    summary:
      'Visitors and online followers across the globe paid tribute on December 12 following the passing of the beloved 1-year-old primate.',
    content: [
      'TOKYO — Animal lovers around the world shared tributes on December 12, 2026 following news that Punch, a 1-year-old Japanese zoo monkey whose playful videos captured millions of hearts online, had passed away.',
      'Zookeepers thanked international supporters for sending flowers and messages honoring the young primate.',
    ],
    category: 'World',
    subCategory: 'Asia-Pacific',
    date: 'Dec 12, 2026',
    time: '1 day ago',
    readTime: '2 min read',
    views: '1.4M Views',
    author: 'Kenji Takahashi',
    authorRole: 'Tokyo Bureau',
    image: 'svg-climate-globe',
  },
];
