import { useState, useRef, useEffect } from 'react';

import type { Lang } from '../data/docsData';

interface CodeBlockProps {
  code: string;
  language: string;
  filename?: string;
  lang?: Lang;
}

export function CodeBlock({
  code,
  language,
  filename,
  lang = 'fr',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1600);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div className="doc-code-block">
      <div className="doc-code-header">
        <span className="doc-code-meta">
          {filename ? `${filename} · ${language}` : language}
        </span>
        <button
          type="button"
          className={`doc-copy-btn${copied ? ' is-copied' : ''}`}
          onClick={handleCopy}
          aria-label={lang === 'en' ? 'Copy code' : 'Copier le code'}
        >
          {copied
            ? lang === 'en'
              ? 'Copied'
              : 'Copié'
            : lang === 'en'
              ? 'Copy'
              : 'Copier'}
        </button>
      </div>
      <pre className="doc-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
