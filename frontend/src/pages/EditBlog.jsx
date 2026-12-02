import { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import BlogEditor from '../components/BlogEditor';
import { AuthContext } from '../context/AuthContext';
import { API_URL } from '../utils/blogUtils';

const EditBlog = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching article');
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

  const handleUpdate = async ({ title, content, tags, status }) => {
    setError('');
    setIsSubmitting(true);
    try {
      await axios.put(`${API_URL}/api/blogs/${id}`, {
        title,
        content,
        tags,
        status,
      });
      navigate(`/blogs/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating article');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 animate-pulse space-y-6">
        <div className="h-6 w-36 bg-stone-200 rounded" />
        <div className="h-96 bg-white rounded-3xl border border-stone-200" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
        <h2 className="font-serif text-2xl font-bold text-stone-900 mb-2">
          {error || 'Article not found'}
        </h2>
        <Link
          to="/my-blogs"
          className="inline-block mt-4 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold"
        >
          Back to My Blogs
        </Link>
      </div>
    );
  }

  const isOwner = user && blog.author && user._id === blog.author._id;
  if (!isOwner) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 bg-white rounded-3xl border border-stone-200 p-8">
        <h2 className="font-serif text-2xl font-bold text-stone-900 mb-2">Not Authorized</h2>
        <p className="text-sm text-stone-500 mb-6">You can only edit articles that you authored.</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <BlogEditor
      mode="edit"
      initialTitle={blog.title}
      initialContent={blog.content}
      initialTags={blog.tags || []}
      initialStatus={blog.status || 'published'}
      backTo={`/blogs/${id}`}
      backLabel="Back to article"
      error={error}
      isSubmitting={isSubmitting}
      onSubmit={handleUpdate}
    />
  );
};

export default EditBlog;
