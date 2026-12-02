import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  FileEdit,
  Globe,
  Hash,
  Plus,
  Save,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import ArticleContent from './ArticleContent';
import { SUGGESTED_TOPICS, getReadingTime } from '../utils/blogUtils';

const BlogEditor = ({
  mode = 'create',
  initialTitle = '',
  initialContent = '',
  initialTags = [],
  initialStatus = 'published',
  backTo = '/',
  backLabel = 'Back to home',
  error = '',
  isSubmitting = false,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [tags, setTags] = useState(initialTags);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [activeTab, setActiveTab] = useState('write');
  const [localError, setLocalError] = useState('');

  const { words, label: readingLabel } = getReadingTime(content);

  const addTag = (raw) => {
    const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!cleaned) return;
    if (tags.length >= 8) {
      setLocalError('You can add up to 8 topic tags per article.');
      return;
    }
    const exists = tags.some((t) => t.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      setTags((prev) => [...prev, cleaned]);
      setLocalError('');
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (!title.trim()) {
      setLocalError('Please enter an article title.');
      return;
    }
    if (!content.trim()) {
      setLocalError('Please write some content for your article.');
      return;
    }

    // Include any pending text typed in the tag input
    let finalTags = [...tags];
    const pendingTag = tagInput.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (
      pendingTag &&
      finalTags.length < 8 &&
      !finalTags.some((t) => t.toLowerCase() === pendingTag.toLowerCase())
    ) {
      finalTags.push(pendingTag);
    }

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      tags: finalTags,
      status,
    });
  };

  const displayError = localError || error;
  const submitButtonLabel =
    mode === 'edit'
      ? isSubmitting
        ? 'Saving...'
        : status === 'published'
        ? 'Update & Publish'
        : 'Save Draft'
      : isSubmitting
      ? status === 'published'
        ? 'Publishing...'
        : 'Saving Draft...'
      : status === 'published'
      ? 'Publish Story'
      : 'Save as Draft';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel}</span>
        </Link>

        {/* Write / Preview Mode Toggle */}
        <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'write'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <FileEdit className="w-3.5 h-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xs border border-stone-200/80">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-stone-100">
          <div>
            <h1 className="font-serif text-3xl font-bold text-stone-900">
              {mode === 'edit' ? 'Edit Story' : 'Write a New Story'}
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Craft your article, tag relevant topics, and choose whether to publish or save as a draft.
            </p>
          </div>
          <div className="text-xs font-medium text-stone-500 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-full">
            {words} {words === 1 ? 'word' : 'words'} • {readingLabel}
          </div>
        </div>

        {displayError && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 text-sm font-medium border border-red-200">
            {displayError}
          </div>
        )}

        {activeTab === 'preview' ? (
          <div className="py-4">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  status === 'published'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mb-6 leading-tight">
              {title.trim() || 'Untitled Story'}
            </h2>
            {content.trim() ? (
              <ArticleContent content={content} dropCap={true} />
            ) : (
              <p className="text-stone-400 italic">Nothing written yet. Switch back to Write to start composing.</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-7">
            {/* Title */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="blog-title" className="block text-sm font-semibold text-stone-800">
                  Article Title
                </label>
                <span className="text-xs text-stone-400">{title.length}/160</span>
              </div>
              <input
                id="blog-title"
                type="text"
                maxLength={160}
                required
                className="w-full px-4 py-3.5 bg-stone-50/70 border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-500/30 focus:border-primary-600 focus:bg-white transition-all outline-none font-serif text-xl sm:text-2xl font-semibold text-stone-900 placeholder:text-stone-400 placeholder:font-normal"
                placeholder="Give your story a compelling headline..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Publish Status Toggle */}
            <div>
              <span className="block text-sm font-semibold text-stone-800 mb-2">
                Visibility Status
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('published')}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    status === 'published'
                      ? 'border-primary-600 bg-primary-50/60 ring-2 ring-primary-500/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      status === 'published'
                        ? 'bg-primary-600 text-white'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-stone-900">Published</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      Appears on the Blinkwell home feed and your public author page.
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setStatus('draft')}
                  className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    status === 'draft'
                      ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      status === 'draft'
                        ? 'bg-amber-500 text-white'
                        : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    <FileEdit className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-sm font-bold text-stone-900">Draft</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      Saved privately in My Blogs so you can polish and publish later.
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Tags Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="blog-tags" className="block text-sm font-semibold text-stone-800">
                  Topic Tags <span className="font-normal text-stone-400">(up to 8)</span>
                </label>
                <span className="text-xs text-stone-400">{tags.length}/8 tags</span>
              </div>

              <div className="p-3 bg-stone-50/70 border border-stone-200 rounded-xl focus-within:ring-2 focus-within:ring-primary-500/30 focus-within:border-primary-600 focus-within:bg-white transition-all">
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-50 text-primary-800 border border-primary-200"
                      >
                        <Hash className="w-3 h-3 text-primary-500" />
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          aria-label={`Remove tag ${tag}`}
                          className="p-0.5 rounded-full hover:bg-primary-200/70 text-primary-700 transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    id="blog-tags"
                    type="text"
                    className="flex-1 bg-transparent text-sm text-stone-800 placeholder:text-stone-400 outline-none py-1"
                    placeholder="Add a topic tag (press Enter or comma)..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                  />
                  <button
                    type="button"
                    onClick={() => addTag(tagInput)}
                    disabled={!tagInput.trim()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-primary-700 text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>

              {/* Suggested Topic Pills */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs text-stone-400 mr-1">
                  <Sparkles className="w-3 h-3" />
                  Suggested:
                </span>
                {SUGGESTED_TOPICS.map((topic) => {
                  const selected = tags.some((t) => t.toLowerCase() === topic.toLowerCase());
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => (selected ? removeTag(topic) : addTag(topic))}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      {selected ? `✓ ${topic}` : `+ ${topic}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label htmlFor="blog-content" className="block text-sm font-semibold text-stone-800">
                  Story Content
                </label>
                <span className="text-xs text-stone-400">
                  Supports blank-line paragraphs, ## headings, &gt; quotes, and - lists
                </span>
              </div>
              <textarea
                id="blog-content"
                required
                rows={14}
                className="w-full px-5 py-4 bg-stone-50/70 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-primary-500/30 focus:border-primary-600 focus:bg-white transition-all outline-none resize-y font-serif text-lg text-stone-800 leading-relaxed placeholder:text-stone-400 placeholder:font-sans placeholder:text-base"
                placeholder="Tell your story... Separate paragraphs with a blank line for clean editorial formatting."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {/* Submit Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-100">
              <Link
                to={backTo}
                className="px-5 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-7 py-3 bg-stone-900 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-60 cursor-pointer"
              >
                {mode === 'edit' ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                {submitButtonLabel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BlogEditor;

