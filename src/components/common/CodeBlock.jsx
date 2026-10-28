import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const CodeBlock = ({ code = '', language = 'python', title = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-[var(--panel-border)] bg-[var(--surface)] overflow-hidden my-3">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--panel-border)] bg-[var(--surface-hover)]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase font-semibold text-[var(--accent)] tracking-wider">
            {language}
          </span>
          {title && (
            <span className="text-[12px] font-medium text-[var(--text-muted)] border-l border-[var(--panel-border)] pl-2">
              {title}
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-active)] transition-colors"
          title="Copy code to clipboard"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} className="text-[var(--success)]" />
              <span className="text-[var(--success)]">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 overflow-x-auto scrollbar-thin font-mono text-[13px] leading-relaxed text-[var(--text-main)] bg-[var(--card-bg)]">
        <pre className="whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
