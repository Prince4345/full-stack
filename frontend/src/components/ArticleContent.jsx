import { Fragment } from 'react';

const renderInlineFormatting = (text) => {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-stone-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-stone-100 border border-stone-200 text-stone-800 text-[0.88em] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
};

const ArticleContent = ({ content = '', dropCap = true }) => {
  const blocks = content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const firstParagraphIndex = blocks.findIndex((block) => {
    if (
      block.startsWith('### ') ||
      block.startsWith('## ') ||
      block.startsWith('# ') ||
      block.startsWith('> ')
    ) {
      return false;
    }
    const lines = block.split('\n');
    return !lines.every((line) => /^[-*]\s+/.test(line.trim()));
  });

  return (
    <div className="space-y-6 text-stone-800 font-serif text-[1.125rem] sm:text-[1.2rem] leading-[1.82]">
      {blocks.map((block, index) => {
        if (block.startsWith('### ')) {
          return (
            <h3
              key={index}
              className="font-sans text-xl font-bold text-stone-900 pt-4 tracking-tight"
            >
              {renderInlineFormatting(block.slice(4))}
            </h3>
          );
        }

        if (block.startsWith('## ')) {
          return (
            <h2
              key={index}
              className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 pt-5 tracking-tight"
            >
              {renderInlineFormatting(block.slice(3))}
            </h2>
          );
        }

        if (block.startsWith('# ')) {
          return (
            <h2
              key={index}
              className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 pt-5 tracking-tight"
            >
              {renderInlineFormatting(block.slice(2))}
            </h2>
          );
        }

        if (block.startsWith('> ')) {
          const quoteText = block
            .split('\n')
            .map((line) => line.replace(/^>\s?/, ''))
            .join(' ');
          return (
            <blockquote
              key={index}
              className="border-l-4 border-primary-600 pl-5 py-1 italic text-stone-700 bg-stone-50/80 rounded-r-xl pr-4"
            >
              {renderInlineFormatting(quoteText)}
            </blockquote>
          );
        }

        const lines = block.split('\n');
        const isBulletList = lines.every((line) => /^[-*]\s+/.test(line.trim()));
        if (isBulletList) {
          return (
            <ul key={index} className="list-disc pl-6 space-y-2 marker:text-primary-600">
              {lines.map((line, liIdx) => (
                <li key={liIdx}>{renderInlineFormatting(line.trim().replace(/^[-*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        const useDropCap = dropCap && index === firstParagraphIndex;

        return (
          <p
            key={index}
            className={useDropCap ? 'editorial-dropcap whitespace-pre-line' : 'whitespace-pre-line'}
          >
            {renderInlineFormatting(block)}
          </p>
        );
      })}
    </div>
  );
};

export default ArticleContent;
