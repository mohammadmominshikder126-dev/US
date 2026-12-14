import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Edit3,
  Eye,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Radio,
  RotateCcw,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { NAV_ITEMS, VISIT_LINKS } from '../data/newsData';
import {
  CategoryKey,
  ImageAssetKey,
  NewsArticle,
  VisitorStats,
} from '../types/news';
import { UsNewstodayLogo } from './BrandVisuals';

interface AdminPanelProps {
  articles: NewsArticle[];
  visitorStats: VisitorStats;
  adminToken: string | null;
  onAdminLogin: (token: string) => void;
  onAdminLogout: () => void;
  onAddArticle: (article: Omit<NewsArticle, 'id'>) => Promise<void>;
  onUpdateArticle: (article: NewsArticle) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onResetDefaults: () => Promise<void>;
  onExitAdmin: () => void;
}

interface AdminStatusResponse {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
}

export function AdminPanel({
  articles,
  visitorStats,
  adminToken,
  onAdminLogin,
  onAdminLogout,
  onAddArticle,
  onUpdateArticle,
  onDeleteArticle,
  onResetDefaults,
  onExitAdmin,
}: AdminPanelProps) {
  const [authStatus, setAuthStatus] = useState<AdminStatusResponse | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form fields (used for both New Post & Editing existing post)
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryKey, 'Home'>>('National News');
  const [sourceUrl, setSourceUrl] = useState('');
  const [date, setDate] = useState(() =>
    new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  );
  const [time, setTime] = useState(() =>
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  );
  const [readTime, setReadTime] = useState('2 min read');
  const [views, setViews] = useState('48K Views');
  const [author, setAuthor] = useState('UsNewstoday Desk');
  const [imageKey, setImageKey] = useState<ImageAssetKey>('us-flag-official');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [isBreaking, setIsBreaking] = useState(true);
  const [isTopStory, setIsTopStory] = useState(false);

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
    }
    fetch('/api/admin/status', { headers })
      .then((res) => res.json())
      .then((data: AdminStatusResponse) => {
        if (!active) return;
        setAuthStatus(data);
        if (adminToken && !data.authenticated) {
          onAdminLogout();
        }
      })
      .catch(() => {
        if (active) {
          setAuthStatus({ configured: true, mode: 'env', authenticated: false });
        }
      });
    return () => {
      active = false;
    };
  }, [adminToken, onAdminLogout]);

  const notify = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const notifyError = (msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setBodyText('');
    setCategory('National News');
    setSourceUrl('');
    setDate(
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    );
    setTime(
      new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    );
    setReadTime('2 min read');
    setViews('48K Views');
    setAuthor('UsNewstoday Desk');
    setImageKey('us-flag-official');
    setCustomImageUrl('');
    setIsBreaking(true);
    setIsTopStory(false);
  };

  const startEdit = (item: NewsArticle) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setBodyText(item.content.join('\n\n'));
    setCategory(item.category);
    setDate(item.date);
    setTime(item.time);
    setReadTime(item.readTime);
    setViews(item.views);
    setAuthor(item.author);
    setImageKey(item.image);
    setCustomImageUrl(item.customImageUrl || '');
    setSourceUrl(item.sourceUrl || '');
    setIsBreaking(Boolean(item.isBreaking));
    setIsTopStory(Boolean(item.isTopStory));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const trimmed = passcodeInput.trim();
    if (!trimmed) {
      setAuthError('Please enter an admin passcode.');
      return;
    }

    const isClaimMode = authStatus?.mode === 'unclaimed';
    if (isClaimMode) {
      if (trimmed.length < 6) {
        setAuthError('Passcode must be at least 6 characters.');
        return;
      }
      if (trimmed !== confirmPasscode.trim()) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = isClaimMode ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      if (data.token) {
        setPasscodeInput('');
        setConfirmPasscode('');
        onAdminLogin(data.token);
      }
    } catch {
      setAuthError('Unable to reach the backend server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const paragraphs = bodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    setSubmitting(true);
    setErrorMessage(null);
    try {
      if (editingId) {
        const existing = articles.find((a) => a.id === editingId);
        if (existing) {
          await onUpdateArticle({
            ...existing,
            title: title.trim(),
            summary: summary.trim(),
            content: paragraphs.length > 0 ? paragraphs : [summary.trim()],
            category,
            date: date.trim() || existing.date,
            time: time.trim() || existing.time,
            readTime: readTime.trim() || existing.readTime,
            views: views.trim() || existing.views,
            author: author.trim() || existing.author,
            image: imageKey,
            customImageUrl: customImageUrl.trim() || undefined,
            sourceUrl: sourceUrl.trim() || existing.sourceUrl || VISIT_LINKS.defaultPost,
            isBreaking,
            isFeaturedSlider: isBreaking,
            isTopStory,
          });
          notify('Updated live across all connected user devices.');
          resetForm();
        }
        return;
      }

      await onAddArticle({
        title: title.trim(),
        summary: summary.trim(),
        content:
          paragraphs.length > 0
            ? paragraphs
            : [
                summary.trim(),
                'Reported by the UsNewstoday Editorial Desk as international correspondents follow continuing developments.',
              ],
        category,
        date: date.trim() || 'Dec 13, 2026',
        time: time.trim() || 'Just now',
        readTime: readTime.trim() || '2 min read',
        views: views.trim() || '48K Views',
        author: author.trim() || 'UsNewstoday Desk',
        authorRole: 'Newsroom Correspondent',
        image: imageKey,
        customImageUrl: customImageUrl.trim() || undefined,
        sourceUrl: sourceUrl.trim() || VISIT_LINKS.defaultPost,
        isBreaking,
        isFeaturedSlider: isBreaking,
        isTopStory,
      });
      notify('Published live! Every connected reader sees this post immediately.');
      resetForm();
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'Failed to save article.');
    } finally {
      setSubmitting(false);
    }
  };

  // RENDER FIRST-RUN SETUP OR SIGN-IN GATE WHEN NOT AUTHENTICATED
  if (!adminToken) {
    const isClaim = authStatus?.mode === 'unclaimed';
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex flex-col">
        <header className="bg-[#0B162C] text-white border-b border-white/10">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
            <UsNewstodayLogo size="sm" />
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#FFD000] hover:bg-[#ffe042] text-black px-4 py-2 rounded-[4px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleAuthSubmit}
            className="w-full max-w-md bg-white border border-neutral-200 rounded-lg shadow-md p-6 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#0E4D92] text-white flex items-center justify-center shrink-0">
                {isClaim ? <KeyRound className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#111111]">
                  {isClaim ? 'Set Up Admin Passcode' : 'UsNewstoday Admin Sign-In'}
                </h1>
                <p className="text-xs text-neutral-500">
                  {isClaim
                    ? 'Create your editorial passcode once to lock and manage the live newsroom.'
                    : 'Sign in to publish live news and track real-time reader analytics.'}
                </p>
              </div>
            </div>

            {authError && (
              <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                {isClaim ? 'Create Admin Passcode (min 6 chars)' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode..."
                className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63D8]"
              />
            </div>

            {isClaim && (
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Confirm Admin Passcode
                </label>
                <input
                  type="password"
                  required
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Re-enter passcode..."
                  className="w-full rounded border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D63D8]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded bg-[#1D63D8] hover:bg-[#1552B8] disabled:opacity-60 text-white font-extrabold text-sm py-2.5 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : isClaim
                ? 'Save Passcode & Open Admin Panel'
                : 'Sign In to Admin Panel'}
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#0A0A0A]">
      {/* Admin Top Header */}
      <header className="bg-[#0B162C] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <UsNewstodayLogo size="sm" />
            <div className="text-[11px] text-neutral-300 border-l border-white/15 pl-3">
              <div className="text-white font-bold text-xs flex items-center gap-2">
                <span>Admin Panel · Real-Time Sync</span>
                <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {visitorStats.onlineUsers ?? 1} Live Online
                </span>
              </div>
              <div>Publish News · Instant User Broadcast · Visitor Analytics</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await onResetDefaults();
                  resetForm();
                  notify('Restored default news feed across all connected users.');
                } catch (err) {
                  notifyError(err instanceof Error ? err.message : 'Reset failed.');
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-neutral-200 px-3 py-2 rounded-[4px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Feed</span>
            </button>

            <button
              type="button"
              onClick={onAdminLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 text-neutral-200 px-3 py-2 rounded-[4px] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#FFD000] hover:bg-[#ffe042] text-black px-4 py-2 rounded-[4px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Live Website</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {statusMessage && (
          <div
            role="status"
            className="rounded-md bg-[#04235E] text-white px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between shadow"
          >
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FFD000]" />
              {statusMessage}
            </span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-md bg-red-600 text-white px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between shadow"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* VISITOR ANALYTICS CARDS */}
        <section aria-label="Visitor analytics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-md border border-neutral-200 p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Live Connected Users</span>
                <Radio className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {visitorStats.onlineUsers ?? 1}
              </div>
              <div className="mt-1 text-[11px] text-emerald-700 font-semibold">
                Real-time WebSocket active
              </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Total Website Visitors</span>
                <Users className="w-4 h-4 text-[#042566]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {visitorStats.totalVisits.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-neutral-500">
                Last visit: {visitorStats.lastVisitAt}
              </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Today&apos;s Visitors</span>
                <TrendingUp className="w-4 h-4 text-[#16A34A]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {visitorStats.todayVisits.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-neutral-500">
                Live tracked sessions today
              </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Article Reads Recorded</span>
                <Eye className="w-4 h-4 text-[#DC1E28]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {visitorStats.articleViews.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-neutral-500">
                Individual story opens tracked
              </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Published News Stories</span>
                <FileText className="w-4 h-4 text-[#CA8A04]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                {articles.length}
              </div>
              <div className="mt-1 text-[11px] text-neutral-500">
                Synced to server database
              </div>
            </div>
          </div>
        </section>

        {/* MAIN GRID: POST / EDIT NEWS FORM + EXISTING STORIES MANAGER */}
        <section className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-neutral-200 rounded-md p-5 space-y-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="font-extrabold text-base text-[#0A0A0A] flex items-center gap-2">
                {editingId ? (
                  <>
                    <Edit3 className="w-4 h-4 text-[#042566]" />
                    <span>Edit News &amp; Time</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-[#042566]" />
                    <span>Post Live News</span>
                  </>
                )}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-neutral-500 hover:text-black cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Headline *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter news headline..."
                className="w-full rounded border border-neutral-300 px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Short Summary *
              </label>
              <textarea
                required
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief editorial summary..."
                className="w-full rounded border border-neutral-300 px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Full Article Body (Optional)
              </label>
              <textarea
                rows={3}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Full news paragraphs..."
                className="w-full rounded border border-neutral-300 px-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  News Date
                </label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="Dec 13, 2026"
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  News Time (Editable)
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="Just now"
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Views Label
                </label>
                <input
                  type="text"
                  value={views}
                  onChange={(e) => setViews(e.target.value)}
                  placeholder="48K Views / 1.2M Views"
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Read Time
                </label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="2 min read"
                  className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<CategoryKey, 'Home'>)
                  }
                  className="w-full rounded border border-neutral-300 px-2.5 py-2 text-xs bg-white"
                >
                  {NAV_ITEMS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Preset Image
                </label>
                <select
                  value={imageKey}
                  onChange={(e) => setImageKey(e.target.value as ImageAssetKey)}
                  className="w-full rounded border border-neutral-300 px-2.5 py-2 text-xs bg-white"
                >
                  <option value="us-flag-official">US Flag (Official)</option>
                  <option value="nextearn-poster">NEXTEARN × INDITEX Poster</option>
                  <option value="nextearn-kevin">NEXTEARN (Sir Drum Dale Kevin)</option>
                  <option value="amancio-ortega">INDITEX (Sir Amancio Ortega)</option>
                  <option value="google-play-launch">Google Play Launch</option>
                  <option value="nextearn-app">NEXTEARN App</option>
                  <option value="us-flag">US / Capitol Diplomacy</option>
                  <option value="hero-gaza">World / Middle East</option>
                  <option value="business-economy">Business Skyline</option>
                  <option value="tech-chatgpt">Technology AI</option>
                  <option value="sports-argentina">Sports Stadium</option>
                  <option value="zelensky-briefing">Press Briefing</option>
                  <option value="svg-market-chart">Market Chart</option>
                  <option value="svg-climate-globe">Climate Earth</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Custom Image URL (Optional)
              </label>
              <input
                type="url"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                VISIT Button Target URL (Optional)
              </label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://... (defaults to Foreign Affairs)"
                className="w-full rounded border border-neutral-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
              />
            </div>

            <div className="flex items-center gap-5 text-xs pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={isBreaking}
                  onChange={(e) => setIsBreaking(e.target.checked)}
                />
                <span>Mark Breaking</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={isTopStory}
                  onChange={(e) => setIsTopStory(e.target.checked)}
                />
                <span>Top Story Alert</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded bg-[#1D63D8] hover:bg-[#1552B8] disabled:opacity-60 text-white font-extrabold text-xs sm:text-sm py-2.5 cursor-pointer"
            >
              {submitting
                ? 'Syncing to Live Website...'
                : editingId
                ? 'Save & Sync Live Update'
                : 'Publish Live to All Users'}
            </button>
          </form>

          {/* RIGHT: ALL NEWS LIST WITH QUICK TIME EDIT & DELETE */}
          <div className="bg-white border border-neutral-200 rounded-md shadow-xs overflow-hidden">
            <div className="px-4 py-3.5 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#0A0A0A]">
                Manage Published News ({articles.length})
              </h2>
              <span className="text-xs text-neutral-500">
                Changes broadcast instantly to every connected user
              </span>
            </div>

            <div className="divide-y divide-neutral-200 max-h-[680px] overflow-y-auto">
              {articles.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    editingId === item.id ? 'bg-amber-50' : 'hover:bg-neutral-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="text-[#042566] uppercase">{item.category}</span>
                      <span className="text-neutral-300">·</span>
                      <span className="inline-flex items-center gap-1 text-neutral-600 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {item.date} · {item.time}
                      </span>
                      <span className="text-neutral-300">·</span>
                      <span className="inline-flex items-center gap-1 text-[#1D63D8]">
                        <Eye className="w-3 h-3" />
                        {item.views}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#0A0A0A] mt-1 line-clamp-1">
                      {item.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.isBreaking && (
                      <span className="px-2 py-0.5 rounded bg-[#FFD000] text-black text-[10px] font-extrabold">
                        BREAKING
                      </span>
                    )}
                    {item.isTopStory && (
                      <span className="px-2 py-0.5 rounded bg-[#0B162C] text-white text-[10px] font-extrabold">
                        TOP
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#042566] hover:bg-[#063284] text-white text-xs font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit / Time</span>
                    </button>
                    {articles.length > 5 && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await onDeleteArticle(item.id);
                            if (editingId === item.id) resetForm();
                            notify('Deleted article across all connected users.');
                          } catch (err) {
                            notifyError(
                              err instanceof Error ? err.message : 'Failed to delete.'
                            );
                          }
                        }}
                        aria-label={`Delete ${item.title}`}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
