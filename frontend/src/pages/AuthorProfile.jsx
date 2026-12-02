import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, BookOpen, Calendar, Edit3, Check, X } from 'lucide-react';
import BlogCard from '../components/BlogCard';
import { AuthContext } from '../context/AuthContext';
import { API_URL, formatDate, getInitials } from '../utils/blogUtils';

const AuthorProfile = () => {
  const { id } = useParams();
  const { user, updateProfile } = useContext(AuthContext);

  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingBio, setEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState('');
  const [savingBio, setSavingBio] = useState(false);

  useEffect(() => {
    const fetchAuthorData = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_URL}/api/blogs/author/${id}`);
        setAuthor(res.data.author);
        setBlogs(res.data.blogs || []);
        setBioInput(res.data.author?.bio || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Author not found');
      } finally {
        setLoading(false);
      }
    };
    fetchAuthorData();
  }, [id]);

  const isOwnProfile = user && author && user._id === author._id;

  const handleSaveBio = async () => {
    setSavingBio(true);
    try {
      const updated = await updateProfile({ bio: bioInput });
      setAuthor((prev) => ({ ...prev, bio: updated.bio }));
      setEditingBio(false);
    } catch (err) {
      console.error('Failed to update bio', err);
    } finally {
      setSavingBio(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-12 animate-pulse space-y-8">
        <div className="h-44 bg-white rounded-3xl border border-stone-200" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 bg-white rounded-2xl border border-stone-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !author) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
        <h2 className="font-serif text-2xl font-bold text-stone-900 mb-2">
          {error || 'Author not found'}
        </h2>
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to all articles</span>
      </Link>

      {/* Author Header Card */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/80 shadow-xs mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-stone-900 text-white font-serif text-2xl font-bold flex items-center justify-center shrink-0 shadow-sm">
            {getInitials(author.name)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
                {author.name}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-100">
                Blinkwell Author
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 mt-2">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {blogs.length} published {blogs.length === 1 ? 'article' : 'articles'}
              </span>
              {author.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Joined {formatDate(author.createdAt)}
                </span>
              )}
            </div>

            {/* Bio */}
            <div className="mt-4">
              {editingBio ? (
                <div className="space-y-2 max-w-xl">
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Write a short bio about what you write..."
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500/25 focus:border-primary-600 outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveBio}
                      disabled={savingBio}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {savingBio ? 'Saving...' : 'Save Bio'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBio(false);
                        setBioInput(author.bio || '');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 text-stone-600 text-xs font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <p className="text-sm text-stone-600 leading-relaxed max-w-2xl">
                    {author.bio ||
                      (isOwnProfile
                        ? 'Add a short author bio so readers can learn more about you.'
                        : `${author.name} shares stories and essays on Blinkwell.`)}
                  </p>
                  {isOwnProfile && (
                    <button
                      type="button"
                      onClick={() => setEditingBio(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      Edit bio
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Author's Published Articles */}
      <section>
        <h2 className="font-serif text-2xl font-bold text-stone-900 mb-6">
          Published by {author.name}
        </h2>
        {blogs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200">
            <p className="text-stone-500 text-sm">
              {author.name} hasn&apos;t published any articles yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AuthorProfile;

