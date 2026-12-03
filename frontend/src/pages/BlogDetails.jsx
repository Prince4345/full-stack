import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Edit3,
  FileEdit,
  Hash,
  Share2,
  Trash2,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import ArticleContent from '../components/ArticleContent';
import BlogCard from '../components/BlogCard';
import ConfirmModal from '../components/ConfirmModal';
import { API_URL, formatDate, getInitials, getReadingTime, readFeedCache } from '../utils/blogUtils';

const BlogDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [blog, setBlog] = useState(() => readFeedCache().find((item) => item._id === id) || null);
  const [loading, setLoading] = useState(() => !readFeedCache().some((item) => item._id === id));
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
      } else {
        setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    let cancelled = false;
    const fetchBlog = async () => {
      const cached = readFeedCache().find((item) => item._id === id) || null;
      if (cached) {
        setBlog((prev) => (prev && prev._id === id ? prev : cached));
        setLoading(false);
      }
      try {
        const res = await axios.get(`${API_URL}/api/blogs/${id}`);
        if (!cancelled) {
          setBlog(res.data);
          setError('');
        }
      } catch (err) {
        if (!cancelled && !cached) {
          setError(err.response?.data?.message || 'Article not found');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchBlog();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`${API_URL}/api/blogs/${id}`);
      setShowDeleteModal(false);
      navigate('/my-blogs');
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting article');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6 animate-pulse">
        <div className="h-4 w-28 bg-stone-200 rounded" />
        <div className="h-12 w-4/5 bg-stone-200 rounded-xl" />
        <div className="h-14 w-full bg-stone-100 rounded-2xl" />
        <div className="space-y-4 pt-6">
          <div className="h-5 w-full bg-stone-100 rounded" />
          <div className="h-5 w-11/12 bg-stone-100 rounded" />
          <div className="h-5 w-4/5 bg-stone-100 rounded" />
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
        <h2 className="font-serif text-2xl font-bold text-stone-900 mb-2">
          {error || 'Article not found'}
        </h2>
        <p className="text-sm text-stone-500 mb-6">
          This story may have been removed or is currently saved as a private draft.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home Feed
        </Link>
      </div>
    );
  }

  const isOwner = user && blog.author && user._id === blog.author._id;
  const readingTime = getReadingTime(blog.content);
  const tags = Array.isArray(blog.tags) ? blog.tags : [];
  const relatedBlogs = Array.isArray(blog.relatedBlogs) ? blog.relatedBlogs.slice(0, 3) : [];
  const authorId = blog.author?._id;
  const authorName = blog.author?.name || 'Anonymous';

  return (
    <div className="max-w-5xl mx-auto">
      {/* Subtle Top Reading Progress Bar */}
      <div className="fixed top-16 left-0 right-0 h-0.5 bg-transparent z-40 pointer-events-none">
        <div
          className="h-full bg-primary-600 transition-[width] duration-100"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all articles</span>
        </Link>

        {/* Draft Preview Banner */}
        {blog.status === 'draft' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-amber-900 text-sm font-medium">
              <FileEdit className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Draft Preview</strong> — This story is private and only visible to you.
              </span>
            </div>
            <Link
              to={`/edit/${blog._id}`}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-amber-900 text-white hover:bg-amber-800 transition-colors"
            >
              Edit &amp; Publish
            </Link>
          </div>
        )}

        {/* Main Article Card */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 md:p-14 shadow-xs border border-stone-200/80">
          <header className="mb-10">
            {/* Topic Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/?tag=${encodeURIComponent(tag)}`}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"
                  >
                    <Hash className="w-3 h-3" />
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 leading-[1.15] tracking-tight mb-8">
              {blog.title}
            </h1>

            {/* Author & Reading Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-stone-100 py-5">
              <div className="flex items-center gap-3.5">
                {authorId ? (
                  <Link
                    to={`/author/${authorId}`}
                    className="w-11 h-11 rounded-full bg-primary-100 text-primary-800 font-bold text-sm flex items-center justify-center border border-primary-200 hover:bg-primary-200 transition-colors shrink-0"
                  >
                    {getInitials(authorName)}
                  </Link>
                ) : (
                  <div className="w-11 h-11 rounded-full bg-stone-100 text-stone-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(authorName)}
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2">
                    {authorId ? (
                      <Link
                        to={`/author/${authorId}`}
                        className="font-semibold text-stone-900 hover:text-primary-700 hover:underline transition-colors"
                      >
                        {authorName}
                      </Link>
                    ) : (
                      <span className="font-semibold text-stone-900">{authorName}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(blog.createdAt, 'long')}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 font-medium text-stone-600">
                      <Clock className="w-3.5 h-3.5" />
                      {readingTime.label} ({readingTime.words} words)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-stone-200 hover:bg-stone-50 text-stone-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>

                {isOwner && (
                  <>
                    <Link
                      to={`/edit/${blog._id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowDeleteModal(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Formatted Article Body */}
          <ArticleContent content={blog.content} dropCap={true} />

          {/* Author Spotlight Footer */}
          {authorId && (
            <div className="mt-14 pt-8 border-t border-stone-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <Link
                  to={`/author/${authorId}`}
                  className="w-12 h-12 rounded-full bg-stone-900 text-white font-bold text-sm flex items-center justify-center shrink-0 hover:bg-primary-700 transition-colors"
                >
                  {getInitials(authorName)}
                </Link>
                <div>
                  <div className="text-xs uppercase tracking-wider font-semibold text-stone-400">
                    Written by
                  </div>
                  <Link
                    to={`/author/${authorId}`}
                    className="font-serif text-xl font-bold text-stone-900 hover:text-primary-700 transition-colors"
                  >
                    {authorName}
                  </Link>
                  {blog.author?.bio && (
                    <p className="text-sm text-stone-500 mt-0.5 max-w-md">{blog.author.bio}</p>
                  )}
                </div>
              </div>
              <Link
                to={`/author/${authorId}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-200 hover:border-primary-300 hover:text-primary-700 text-xs font-semibold text-stone-700 transition-colors shrink-0"
              >
                More from {authorName.split(' ')[0]}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </article>
      </div>

      {/* Related Reading (up to 3 related articles) */}
      {relatedBlogs.length > 0 && (
        <section className="mt-16 pt-10 border-t border-stone-200/80">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Related Reading
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                More published stories selected for you
              </p>
            </div>
            <Link
              to="/"
              className="text-sm font-semibold text-primary-700 hover:text-primary-800 hover:underline"
            >
              Browse all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedBlogs.map((related) => (
              <BlogCard key={related._id} blog={related} />
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete this article?"
        message={`Are you sure you want to permanently delete "${blog.title}"? This action cannot be undone.`}
        confirmLabel="Delete Article"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};

export default BlogDetails;
