export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const SUGGESTED_TOPICS = [
  'Technology',
  'Design',
  'Engineering',
  'Writing',
  'Productivity',
  'AI',
  'Culture',
  'Career',
];

export const getReadingTime = (content = '') => {
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return {
    words,
    minutes,
    label: `${minutes} min read`,
  };
};

export const formatDate = (dateString, style = 'short') => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getExcerpt = (content = '', maxLength = 150) => {
  const plain = content
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}...`;
};

export const getInitials = (name = 'U') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

