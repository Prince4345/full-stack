import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BlogEditor from '../components/BlogEditor';
import { API_URL } from '../utils/blogUtils';

const CreateBlog = () => {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async ({ title, content, tags, status }) => {
    setError('');
    setIsSubmitting(true);
    try {
      const res = await axios.post(`${API_URL}/api/blogs`, {
        title,
        content,
        tags,
        status,
      });
      if (status === 'draft') {
        navigate('/my-blogs');
      } else {
        navigate(`/blogs/${res.data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating article');
      setIsSubmitting(false);
    }
  };

  return (
    <BlogEditor
      mode="create"
      backTo="/my-blogs"
      backLabel="Back to My Blogs"
      error={error}
      isSubmitting={isSubmitting}
      onSubmit={handleCreate}
    />
  );
};

export default CreateBlog;
