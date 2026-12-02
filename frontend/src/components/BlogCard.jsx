import { Link } from 'react-router-dom';
import { Clock, ArrowUpRight } from 'lucide-react';
import { formatDate, getExcerpt, getInitials, getReadingTime } from '../utils/blogUtils';

const BlogCard = ({ blog, onTagClick }) => {
  const readingTime = getReadingTime(blog.content);
  const tags = Array.isArray(blog.tags) ? blog.tags : [];
  const authorId = blog.author?._id;
  const authorName = blog.author?.name || 'Anonymous';

  return (
    <article className="group flex flex-col h-full bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-lg hover:border-stone-300 transition-all duration-300">
      {/* Top Meta: Tags & Reading Time */}
      <div className="flex items-center justify-between gap-2 mb-4 min-h-[26px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.length > 0 ? (
            tags.slice(0, 3).map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ) : (
                <Link
                  key={tag}
                  to={`/?tag=${encodeURIComponent(tag)}`}
                  className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"
                >
                  {tag}
                </Link>
              )
            )
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-600">
              Essay
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1 text-xs text-stone-500 shrink-0">
          <Clock className="w-3.5 h-3.5" />
          {readingTime.label}
        </span>
      </div>

      {/* Title & Excerpt */}
      <Link to={`/blogs/${blog._id}`} className="block mb-3">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 group-hover:text-primary-700 transition-colors leading-snug line-clamp-2">
          {blog.title}
        </h2>
      </Link>

      <p className="text-sm text-stone-600 leading-relaxed line-clamp-3 mb-6">
        {getExcerpt(blog.content, 155)}
      </p>

      {/* Footer: Author Link, Date & Read CTA */}
      <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {authorId ? (
            <Link
              to={`/author/${authorId}`}
              className="flex items-center gap-2.5 group/author min-w-0"
            >
              <span className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 font-semibold text-xs flex items-center justify-center border border-stone-200 shrink-0 group-hover/author:bg-primary-50 group-hover/author:text-primary-700 group-hover/author:border-primary-200 transition-colors">
                {getInitials(authorName)}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-800 group-hover/author:text-primary-700 truncate transition-colors">
                  {authorName}
                </div>
                <div className="text-[11px] text-stone-400">{formatDate(blog.createdAt)}</div>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 font-semibold text-xs flex items-center justify-center border border-stone-200">
                {getInitials(authorName)}
              </span>
              <div>
                <div className="text-xs font-semibold text-stone-800">{authorName}</div>
                <div className="text-[11px] text-stone-400">{formatDate(blog.createdAt)}</div>
              </div>
            </div>
          )}
        </div>

        <Link
          to={`/blogs/${blog._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700 group-hover:text-primary-700 transition-colors shrink-0"
        >
          Read
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
};

export default BlogCard;
