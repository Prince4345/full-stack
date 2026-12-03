import { useState, useEffect, useMemo, useContext, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BookOpen,
  PenSquare,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import BlogCard from '../components/BlogCard';
import { AuthContext } from '../context/AuthContext';
import { API_URL, readFeedCache, writeFeedCache } from '../utils/blogUtils';

const Home = () => {
  const { user } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [blogs, setBlogs] = useState(() => readFeedCache());
  const [loading, setLoading] = useState(() => readFeedCache().length === 0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [slowLoad, setSlowLoad] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const selectedTag = searchParams.get('tag') || 'All';

  const loadBlogs = useCallback(async () => {
    const slowTimer = setTimeout(() => setSlowLoad(true), 3500);
    try {
      const res = await axios.get(`${API_URL}/api/blogs`, { timeout: 55000 });
      setBlogs(res.data);
      writeFeedCache(res.data);
      setError('');
    } catch (err) {
      console.error('Error fetching blogs', err);
      if (readFeedCache().length === 0) {
        setError('Unable to connect to the Blinkwell server. Please try again in a moment.');
      }
    } finally {
      clearTimeout(slowTimer);
      setSlowLoad(false);
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const handleRetry = () => {
    setLoading(blogs.length === 0);
    setIsRefreshing(blogs.length > 0);
    setError('');
    loadBlogs();
  };

  useEffect(() => {
    const init = async () => {
      await loadBlogs();
    };
    init();
  }, [loadBlogs]);

  const handleSelectTag = (tag) => {
    if (tag === 'All' || tag === selectedTag) {
      searchParams.delete('tag');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ tag }, { replace: true });
    }
  };

  // Extract unique topic tags sorted by frequency
  const topicPills = useMemo(() => {
    const counts = new Map();
    const displayNames = new Map();

    blogs.forEach((blog) => {
      (blog.tags || []).forEach((tag) => {
        const key = tag.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
        if (!displayNames.has(key)) {
          displayNames.set(key, tag);
        }
      });
    });

    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        name: displayNames.get(key),
        count,
      }));
  }, [blogs]);

  // Live search, topic filter & Newest/Oldest sort
  const filteredBlogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const tagLower = selectedTag.toLowerCase();

    const filtered = blogs.filter((blog) => {
      const matchesTag =
        selectedTag === 'All' ||
        (blog.tags || []).some((t) => t.toLowerCase() === tagLower);

      if (!matchesTag) return false;
      if (!query) return true;

      const titleMatch = blog.title?.toLowerCase().includes(query);
      const contentMatch = blog.content?.toLowerCase().includes(query);
      const authorMatch = blog.author?.name?.toLowerCase().includes(query);
      const tagMatch = (blog.tags || []).some((t) => t.toLowerCase().includes(query));

      return titleMatch || contentMatch || authorMatch || tagMatch;
    });

    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'oldest' ? dateA - dateB : dateB - dateA;
    });
  }, [blogs, searchQuery, selectedTag, sortOrder]);

  const hasActiveFilters = searchQuery.trim() !== '' || selectedTag !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    searchParams.delete('tag');
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Editorial Hero Header */}
      <section className="mb-10 pb-8 border-b border-stone-200/80 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Blinkwell Editorial Feed
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-stone-900 tracking-tight leading-[1.12]">
            Stories worth slowing down for.
          </h1>
          <p className="mt-3 text-base sm:text-lg text-stone-600 leading-relaxed">
            Discover thoughtful essays, technical deep dives, and independent perspectives from the Blinkwell community.
          </p>
        </div>

        <div className="shrink-0">
          {user ? (
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold shadow-sm transition-all"
            >
              <PenSquare className="w-4 h-4" />
              Write an Article
            </Link>
          ) : (
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold shadow-sm transition-all"
            >
              <PenSquare className="w-4 h-4" />
              Start Writing on Blinkwell
            </Link>
          )}
        </div>
      </section>

      {/* Search & Sort Controls */}
      <section className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Live Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, content, tag, or author..."
              aria-label="Search articles"
              className="w-full pl-11 pr-10 py-3 bg-white border border-stone-200 rounded-2xl text-sm text-stone-800 placeholder:text-stone-400 focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 outline-none shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Newest / Oldest Sort Toggle */}
          <div
            className="inline-flex items-center bg-white border border-stone-200 rounded-2xl p-1 shadow-2xs shrink-0"
            role="group"
            aria-label="Sort articles"
          >
            <button
              type="button"
              onClick={() => setSortOrder('newest')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                sortOrder === 'newest'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ArrowDownWideNarrow className="w-3.5 h-3.5" />
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('oldest')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                sortOrder === 'oldest'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ArrowUpNarrowWide className="w-3.5 h-3.5" />
              Oldest
            </button>
          </div>
        </div>

        {/* Topic Tag Pills */}
        {topicPills.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleSelectTag('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                selectedTag === 'All'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              All Topics ({blogs.length})
            </button>
            {topicPills.map((topic) => {
              const isActive = selectedTag.toLowerCase() === topic.name.toLowerCase();
              return (
                <button
                  key={topic.name}
                  type="button"
                  onClick={() => handleSelectTag(topic.name)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-primary-300 hover:text-primary-700'
                  }`}
                >
                  {topic.name} <span className="opacity-70 ml-0.5">({topic.count})</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Result Count Bar */}
      {!loading && !error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            Showing <strong className="text-stone-800">{filteredBlogs.length}</strong>{' '}
            {filteredBlogs.length === 1 ? 'article' : 'articles'}
            {selectedTag !== 'All' && (
              <>
                {' '}
                in <strong className="text-primary-700">{selectedTag}</strong>
              </>
            )}
            {searchQuery.trim() && (
              <>
                {' '}
                matching <strong className="text-stone-800">&ldquo;{searchQuery.trim()}&rdquo;</strong>
              </>
            )}
          </span>
          <div className="flex items-center gap-3">
            {isRefreshing && (
              <span className="inline-flex items-center gap-1 text-stone-400">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Updating...
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-primary-700 hover:text-primary-800 font-semibold hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Article Grid */}
      {loading ? (
        <div className="space-y-6">
          {slowLoad && (
            <div className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-primary-50 border border-primary-100 text-primary-800 text-xs sm:text-sm font-medium">
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              <span>Waking up the Blinkwell server — first request after idle takes a few seconds...</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl p-6 border border-stone-200/80 animate-pulse space-y-4"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-20 bg-stone-100 rounded-full" />
                  <div className="h-4 w-16 bg-stone-100 rounded-full" />
                </div>
                <div className="h-7 w-4/5 bg-stone-100 rounded-lg" />
                <div className="space-y-2">
                  <div className="h-4 w-full bg-stone-100 rounded" />
                  <div className="h-4 w-5/6 bg-stone-100 rounded" />
                  <div className="h-4 w-2/3 bg-stone-100 rounded" />
                </div>
                <div className="pt-4 border-t border-stone-100 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-stone-100" />
                  <div className="h-4 w-24 bg-stone-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="text-center py-16 px-6 bg-white rounded-3xl border border-red-200">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Connection
          </button>
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="text-center py-20 px-6 bg-white rounded-3xl border border-stone-200/80 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center mx-auto mb-4 text-stone-400">
            <BookOpen className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-800 mb-2">
            {hasActiveFilters ? 'No matching articles found' : 'No published articles yet'}
          </h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto mb-6">
            {hasActiveFilters
              ? 'Try adjusting your search keywords or selecting a different topic filter.'
              : 'Be the first writer to publish a story on Blinkwell.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Show all articles
            </button>
          ) : (
            <Link
              to={user ? '/create' : '/register'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
            >
              <PenSquare className="w-4 h-4" />
              Write the First Story
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} onTagClick={handleSelectTag} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
