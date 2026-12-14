import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_ARTICLES } from './data/newsData';
import {
  CategoryKey,
  LanguageCode,
  NewsArticle,
  VisitorStats,
} from './types/news';
import { Header } from './components/Header';
import { HeroAndSidebar } from './components/HeroAndSidebar';
import { CategoryFeedView } from './components/CategoryFeedView';
import { InFocusAndFooter } from './components/InFocusAndFooter';
import { ArticleDetailModal } from './components/Modals';
import { AdminPanel } from './components/AdminPanel';

const STORAGE_LANGUAGE_KEY = 'usnewstoday_language_v1';

function isAdminLocation(): boolean {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || path.startsWith('/admin/') || hash === '#admin';
}

type WsEventPayload =
  | { type: 'init'; articles: NewsArticle[]; visitorStats: VisitorStats }
  | { type: 'article:created'; article: NewsArticle }
  | { type: 'article:updated'; article: NewsArticle }
  | { type: 'article:deleted'; id: string }
  | { type: 'articles:reset'; articles: NewsArticle[] }
  | { type: 'stats:updated'; visitorStats: VisitorStats }
  | { type: 'presence:count'; onlineUsers: number };

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminLocation());

  // Bearer session token stored strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANGUAGE_KEY) as LanguageCode | null;
      if (saved && ['en', 'bn', 'es', 'fr', 'ar', 'hi'].includes(saved)) {
        return saved;
      }
    } catch {
      // fallback to US English
    }
    return 'en';
  });

  const [articles, setArticles] = useState<NewsArticle[]>(INITIAL_ARTICLES);
  const [visitorStats, setVisitorStats] = useState<VisitorStats>({
    totalVisits: 14820,
    todayVisits: 342,
    articleViews: 39410,
    lastVisitAt: new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
    onlineUsers: 1,
  });

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('Home');
  const [activeSubTopic, setActiveSubTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const visitRecordedRef = useRef(false);

  // Sync URL route changes (/admin or #admin)
  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Initial server state fetch + visit registration
  useEffect(() => {
    let active = true;
    fetch('/api/articles')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles(data.articles);
        }
        if (data.visitorStats) {
          setVisitorStats(data.visitorStats);
        }
      })
      .catch(() => {
        // Initial fallback data remains visible
      });

    if (!isAdminLocation() && !visitRecordedRef.current) {
      visitRecordedRef.current = true;
      fetch('/api/visit', { method: 'POST' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && data?.visitorStats) {
            setVisitorStats(data.visitorStats);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, []);

  // Real-time WebSocket connection between Server, Admin Panel, and all User Panels
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let unmounted = false;
    let backoffMs = 1000;

    const connect = () => {
      if (unmounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

      ws.onopen = () => {
        backoffMs = 1000;
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as WsEventPayload;
          if (msg.type === 'init') {
            if (Array.isArray(msg.articles) && msg.articles.length > 0) {
              setArticles(msg.articles);
            }
            if (msg.visitorStats) {
              setVisitorStats(msg.visitorStats);
            }
          } else if (msg.type === 'article:created') {
            setArticles((prev) => {
              if (prev.some((a) => a.id === msg.article.id)) {
                return prev.map((a) => (a.id === msg.article.id ? msg.article : a));
              }
              return [msg.article, ...prev];
            });
          } else if (msg.type === 'article:updated') {
            setArticles((prev) => {
              if (!prev.some((a) => a.id === msg.article.id)) {
                return [msg.article, ...prev];
              }
              return prev.map((a) => (a.id === msg.article.id ? msg.article : a));
            });
            setSelectedArticle((prev) =>
              prev && prev.id === msg.article.id ? msg.article : prev
            );
          } else if (msg.type === 'article:deleted') {
            setArticles((prev) => prev.filter((a) => a.id !== msg.id));
            setSelectedArticle((prev) => (prev && prev.id === msg.id ? null : prev));
          } else if (msg.type === 'articles:reset') {
            setArticles(msg.articles);
          } else if (msg.type === 'stats:updated') {
            setVisitorStats(msg.visitorStats);
          } else if (msg.type === 'presence:count') {
            setVisitorStats((prev) => ({ ...prev, onlineUsers: msg.onlineUsers }));
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => {
        if (unmounted) return;
        reconnectTimer = setTimeout(() => {
          backoffMs = Math.min(backoffMs * 2, 6000);
          connect();
        }, backoffMs);
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  const handleChangeLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    try {
      localStorage.setItem(STORAGE_LANGUAGE_KEY, lang);
    } catch {
      // ignore
    }
  };

  const handleSelectCategory = (cat: CategoryKey, subTopic: string | null = null) => {
    setActiveCategory(cat);
    setActiveSubTopic(subTopic);
    if (cat === 'Home') {
      setSearchQuery('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArticle = (article: NewsArticle) => {
    setSelectedArticle(article);
    fetch(`/api/articles/${encodeURIComponent(article.id)}/read`, {
      method: 'POST',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.visitorStats) {
          setVisitorStats(data.visitorStats);
        }
      })
      .catch(() => {});
  };

  const breakingArticles = useMemo(
    () => articles.filter((a) => a.isBreaking || a.isTopStory),
    [articles]
  );

  const isFilteredView = activeCategory !== 'Home' || searchQuery.trim().length > 0;

  const filteredArticles = useMemo(() => {
    let list = articles;

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          (a.subCategory && a.subCategory.toLowerCase().includes(q)) ||
          (a.inFocusTopic && a.inFocusTopic.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== 'Home') {
      list = list.filter((a) => a.category === activeCategory);
      if (activeSubTopic) {
        const subFiltered = list.filter(
          (a) => a.subCategory?.toLowerCase() === activeSubTopic.toLowerCase()
        );
        if (subFiltered.length > 0) return subFiltered;
      }
      return list;
    }

    return list;
  }, [articles, searchQuery, activeCategory, activeSubTopic]);

  const feedHeading = searchQuery.trim()
    ? `Search: "${searchQuery.trim()}"`
    : `${activeCategory}${activeSubTopic ? ` · ${activeSubTopic}` : ''}`;

  const feedSubtitle = searchQuery.trim()
    ? `${filteredArticles.length} matching stories found across UsNewstoday`
    : `Latest U.S. & international reporting in ${activeCategory}`;

  const adminRequest = useCallback(
    async (url: string, options: RequestInit) => {
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
          ...(options.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAdminToken(null);
        throw new Error('Admin session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(data.error || 'Server request failed.');
      }
      return data;
    },
    [adminToken]
  );

  const handleAddArticle = async (newArticle: Omit<NewsArticle, 'id'>) => {
    const data = await adminRequest('/api/articles', {
      method: 'POST',
      body: JSON.stringify(newArticle),
    });
    if (data.article) {
      setArticles((prev) =>
        prev.some((a) => a.id === data.article.id) ? prev : [data.article, ...prev]
      );
    }
  };

  const handleUpdateArticle = async (updated: NewsArticle) => {
    const data = await adminRequest(`/api/articles/${encodeURIComponent(updated.id)}`, {
      method: 'PUT',
      body: JSON.stringify(updated),
    });
    if (data.article) {
      setArticles((prev) =>
        prev.map((a) => (a.id === data.article.id ? data.article : a))
      );
    }
  };

  const handleDeleteArticle = async (id: string) => {
    await adminRequest(`/api/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const handleResetDefaults = async () => {
    const data = await adminRequest('/api/articles/reset', {
      method: 'POST',
    });
    if (Array.isArray(data.articles)) {
      setArticles(data.articles);
    }
  };

  const handleExitAdmin = () => {
    if (window.location.pathname.toLowerCase().startsWith('/admin')) {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash) {
      window.history.pushState({}, '', window.location.pathname);
    }
    setIsAdminRoute(false);
  };

  if (isAdminRoute) {
    return (
      <AdminPanel
        articles={articles}
        visitorStats={visitorStats}
        adminToken={adminToken}
        onAdminLogin={(token) => setAdminToken(token)}
        onAdminLogout={() => setAdminToken(null)}
        onAddArticle={handleAddArticle}
        onUpdateArticle={handleUpdateArticle}
        onDeleteArticle={handleDeleteArticle}
        onResetDefaults={handleResetDefaults}
        onExitAdmin={handleExitAdmin}
      />
    );
  }

  return (
    <div
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-white text-[#111111]"
    >
      <Header
        activeCategory={activeCategory}
        activeSubTopic={activeSubTopic}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        trendingArticles={articles}
        breakingArticles={breakingArticles}
        onOpenArticle={handleOpenArticle}
      />

      <main className="flex-1 bg-white">
        {isFilteredView ? (
          <CategoryFeedView
            title={feedHeading}
            subtitle={feedSubtitle}
            activeCategory={activeCategory}
            activeSubTopic={activeSubTopic}
            articles={filteredArticles}
            language={language}
            onSelectSubTopic={(sub) => setActiveSubTopic(sub)}
            onBackHome={() => {
              setActiveCategory('Home');
              setActiveSubTopic(null);
              setSearchQuery('');
            }}
            onOpenArticle={handleOpenArticle}
          />
        ) : (
          <HeroAndSidebar
            articles={articles}
            language={language}
            onOpenArticle={handleOpenArticle}
          />
        )}
      </main>

      <InFocusAndFooter
        language={language}
        onSelectCategory={(cat) => handleSelectCategory(cat, null)}
      />

      {selectedArticle && (
        <ArticleDetailModal
          article={selectedArticle}
          relatedArticles={articles.filter(
            (a) =>
              a.id !== selectedArticle.id &&
              a.category === selectedArticle.category
          )}
          language={language}
          onClose={() => setSelectedArticle(null)}
          onSelectArticle={(a) => handleOpenArticle(a)}
        />
      )}
    </div>
  );
}
