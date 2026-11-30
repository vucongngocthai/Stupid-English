import React from 'react';

interface SimpleMarkdownProps {
  text: string;
  className?: string;
}

/**
 * Ultra-lightweight zero-dependency Markdown renderer for AI tutor replies.
 * Cleanly formats **bold**, *italic*, `code`, bullet lists (* / -), and headings
 * so raw markdown stars never leak into the UI.
 */
function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  // Match **bold**, `code`, or *italic* (non-greedy, no stray leading/trailing spaces)
  const tokenRegex = /(\*\*[^*]+?\*\*|`[^`]+?`|\*[^*\n]+?\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key} className="font-extrabold text-[#3E2A1E]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-[#F4E7CE] text-[#5C4033] font-mono text-[11px] font-bold"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key} className="italic font-semibold text-[#5C4033]">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      parts.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

export const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ text, className = '' }) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n');

  return (
    <div className={`space-y-1.5 ${className}`}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={`sp-${idx}`} className="h-0.5" />;
        }

        // Heading (## or ###)
        const headingMatch = line.match(/^#{1,3}\s+(.*)$/);
        if (headingMatch) {
          return (
            <p key={`h-${idx}`} className="font-black text-[#4A3425] pt-0.5">
              {renderInline(headingMatch[1], `h-${idx}`)}
            </p>
          );
        }

        // Bullet list item (- , * , • )
        const bulletMatch = line.match(/^(?:[-*•])\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={`li-${idx}`} className="flex items-start gap-1.5 pl-1">
              <span className="text-sky-600 font-black leading-relaxed shrink-0">•</span>
              <span className="leading-relaxed">{renderInline(bulletMatch[1], `li-${idx}`)}</span>
            </div>
          );
        }

        // Numbered list item (1. , 2. )
        const numberedMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={`ol-${idx}`} className="flex items-start gap-1.5 pl-1">
              <span className="text-sky-700 font-extrabold leading-relaxed shrink-0">
                {numberedMatch[1]}
              </span>
              <span className="leading-relaxed">{renderInline(numberedMatch[2], `ol-${idx}`)}</span>
            </div>
          );
        }

        return (
          <p key={`p-${idx}`} className="leading-relaxed">
            {renderInline(line, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
};
