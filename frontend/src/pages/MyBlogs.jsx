import { useState, useEffect, useMemo, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar,
  Clock,
  Edit3,
  Eye,
  FileEdit,
  Globe,
  PenSquare,
  Trash2,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { API_URL, formatDate, getExcerpt, getReadingTime } from '../utils/blogUtils';

const MyBlogs = () => {
  const { user } = useContext(AuthContext);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const [blogToDelete, setBlogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchMyBlogs = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/blogs/my`);
        setBlogs(res.data);
      } catch (err) {
        console.error('Error fetching my blogs', err);
        setError('Unable to load your articles right now.');
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchMyBlogs();
    }
  }, [user]);

  const counts = useMemo(() => {
    const published = blogs.filter((b) => (b.status || 'published') === 'published').length;
    const draft = blogs.filter((b) => b.status === 'draft').length;
    return {
      all: blogs.length,
      published,
      draft,
    };
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    if (activeTab === 'published') {
      return blogs.filter((b) => (b.status || 'published') === 'published');
    }
    if (activeTab === 'draft') {
      return blogs.filter((b) => b.status === 'draft');
    }
    return blogs;
  }, [blogs, activeTab]);

  const handleToggleStatus = async (blog) => {
    const currentStatus = blog.status || 'published';
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';
    setUpdatingId(blog._id);
    try {
      const res = await axios.put(`${API_URL}/api/blogs/${blog._id}`, {
        status: nextStatus,
      });
      setBlogs((prev) => prev.map((b) => (b._id === blog._id ? res.data : b)));
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;
    setIsDeleting(true);
    try {
      await axios.delete(`${API_URL}/api/blogs/${blogToDelete._id}`);
      setBlogs((prev) => prev.filter((b) => b._id !== blogToDelete._id));
      setBlogToDelete(null);
    } catch (err) {
      console.error('Error deleting blog', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const tabs = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'published', label: 'Published', count: counts.published },
    { key: 'draft', label: 'Drafts', count: counts.draft },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-700">
            Author Dashboard
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
            My Blogs
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Manage your published stories and private drafts in one place.
          </p>
        </div>

        <Link
          to="/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold rounded-full shadow-sm transition-all shrink-0"
        >
          <PenSquare className="w-4 h-4" />
          Write New Story
        </Link>
      </div>

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-7">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80">
          <div className="text-xs font-medium text-stone-500">Total Stories</div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            {counts.all}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80">
          <div className="text-xs font-medium text-emerald-700">Published</div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            {counts.published}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80">
          <div className="text-xs font-medium text-amber-700">Drafts</div>
          <div className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            {counts.draft}
          </div>
        </div>
      </div>

      {/* All / Published / Draft Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-stone-200/80 pb-3">
        <div className="inline-flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200/70">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    isActive
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-200/80 text-stone-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white rounded-2xl border border-stone-200" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-red-200 text-red-600 text-sm font-medium">
          {error}
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="text-center py-20 px-6 bg-white rounded-3xl border border-stone-200/80">
          <div className="w-14 h-14 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-stone-400">
            <FileEdit className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-800 mb-2">
            {activeTab === 'published'
              ? 'No published stories yet'
              : activeTab === 'draft'
              ? 'No drafts saved'
              : "You haven't written any stories yet"}
          </h2>
          <p className="text-sm text-stone-500 mb-6 max-w-md mx-auto">
            {activeTab === 'draft'
              ? 'Save a work in progress as a draft whenever you want to refine it before publishing.'
              : 'Share your thoughts, tutorials, and ideas with the Blinkwell community.'}
          </p>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold rounded-full transition-colors"
          >
            <PenSquare className="w-4 h-4" />
            Start Writing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBlogs.map((blog) => {
            const isDraft = blog.status === 'draft';
            const readingTime = getReadingTime(blog.content);
            const tags = Array.isArray(blog.tags) ? blog.tags : [];

            return (
              <article
                key={blog._id}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-stone-200/80 hover:border-stone-300 shadow-2xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    {isDraft ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        <FileEdit className="w-3 h-3" />
                        Draft
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Globe className="w-3 h-3" />
                        Published
                      </span>
                    )}

                    {tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link to={`/blogs/${blog._id}`} className="block group">
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 group-hover:text-primary-700 transition-colors line-clamp-1">
                      {blog.title}
                    </h2>
                  </Link>

                  <p className="text-sm text-stone-600 line-clamp-2 mt-1.5 leading-relaxed">
                    {getExcerpt(blog.content, 160)}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400 mt-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(blog.updatedAt || blog.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {readingTime.label}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 md:pl-4 md:border-l md:border-stone-100">
                  <Link
                    to={`/blogs/${blog._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isDraft ? 'Preview' : 'View'}
                  </Link>

                  <button
                    type="button"
                    disabled={updatingId === blog._id}
                    onClick={() => handleToggleStatus(blog)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 hover:border-primary-300 hover:text-primary-700 text-stone-700 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {updatingId === blog._id
                      ? 'Updating...'
                      : isDraft
                      ? 'Publish'
                      : 'Move to Draft'}
                  </button>

                  <Link
                    to={`/edit/${blog._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => setBlogToDelete(blog)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(blogToDelete)}
        title="Delete this story?"
        message={
          blogToDelete
            ? `Are you sure you want to permanently delete "${blogToDelete.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Story"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBlogToDelete(null)}
      />
    </div>
  );
};

export default MyBlogs;
