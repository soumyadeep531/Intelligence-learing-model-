import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import CodeBlock from './CodeBlock';

const renderFormattedLine = (line, lineKey) => {
  // Check for bullet list item
  const bulletMatch = line.match(/^([•\-\*]|\d+\.)\s+(.+)$/);
  const isBullet = Boolean(bulletMatch);
  const contentToParse = isBullet ? bulletMatch[2] : line;

  // Split line by inline math: $...$
  const inlineParts = contentToParse.split(/((?<!\\)\$[^\$]+?(?<!\\)\$)/g);

  const parsedSpans = inlineParts.map((part, pIdx) => {
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      const mathString = part.slice(1, -1).trim();
      return <InlineMath key={pIdx} math={mathString} />;
    }

    // Bold text splitting: **text**
    const boldParts = part.split(/(\*\*[^\*]+?\*\*)/g);
    return (
      <span key={pIdx}>
        {boldParts.map((bPart, bIdx) => {
          if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length > 4) {
            return (
              <strong key={bIdx} className="font-semibold text-[var(--text-main)]">
                {bPart.slice(2, -2)}
              </strong>
            );
          }
          // Inline code: `code`
          const codeParts = bPart.split(/(`[^`]+?`)/g);
          return codeParts.map((cPart, cIdx) => {
            if (cPart.startsWith('`') && cPart.endsWith('`') && cPart.length > 2) {
              return (
                <code
                  key={cIdx}
                  className="px-1.5 py-0.5 rounded font-mono text-[12px] bg-[var(--surface-active)] text-[var(--accent-text)] border border-[var(--panel-border)]"
                >
                  {cPart.slice(1, -1)}
                </code>
              );
            }
            return <span key={cIdx}>{cPart}</span>;
          });
        })}
      </span>
    );
  });

  if (isBullet) {
    return (
      <div key={lineKey} className="flex items-start gap-2 my-1 pl-1">
        <span className="text-[var(--accent)] font-bold select-none text-[13px] leading-relaxed">
          {bulletMatch[1].endsWith('.') ? bulletMatch[1] : '•'}
        </span>
        <div className="flex-1">{parsedSpans}</div>
      </div>
    );
  }

  return (
    <div key={lineKey} className="min-h-[1.4em] my-0.5">
      {parsedSpans}
    </div>
  );
};

const FormattedMessage = ({ content = '' }) => {
  if (!content) return null;

  // 1. Split by fenced code blocks: ```lang ... ```
  const codeBlockParts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="leading-relaxed text-[var(--text-main)] text-[14px] space-y-1">
      {codeBlockParts.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const lines = block.slice(3, -3).trim().split('\n');
          const firstLine = lines[0].trim();
          let lang = 'python';
          let codeContent = lines.join('\n');

          if (/^[a-zA-Z0-9_\-\+]+$/.test(firstLine)) {
            lang = firstLine;
            codeContent = lines.slice(1).join('\n');
          }

          return <CodeBlock key={bIdx} code={codeContent} language={lang} />;
        }

        // 2. Split by block math: $$ ... $$
        const mathParts = block.split(/(\$\$[\s\S]*?\$\$)/g);

        return (
          <React.Fragment key={bIdx}>
            {mathParts.map((mathPart, mIdx) => {
              if (mathPart.startsWith('$$') && mathPart.endsWith('$$')) {
                const mathExpr = mathPart.slice(2, -2).trim();
                return (
                  <div key={mIdx} className="overflow-x-auto my-2 py-1 scrollbar-thin">
                    <BlockMath math={mathExpr} />
                  </div>
                );
              }

              // 3. Regular lines
              const lines = mathPart.split('\n');
              return (
                <React.Fragment key={mIdx}>
                  {lines.map((line, lIdx) => renderFormattedLine(line, `${mIdx}-${lIdx}`))}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default FormattedMessage;
