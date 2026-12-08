import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_LABELS, Lang, searchDocs } from '../data/docsData';

interface SearchDrawerProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onSelectResult: (chapterId: string, headingId?: string) => void;
}

const QUICK_TAGS = [
  'io_uring',
  'X25519',
  'add_command',
  'FrameHeader',
  'ThreadPool',
  'ISessionStore',
  'CMake',
];

export function SearchDrawer({
  open,
  lang,
  onClose,
  onSelectResult,
}: SearchDrawerProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const hits = useMemo(() => searchDocs(query, lang), [query, lang]);

  return (
    <>
      <div
        className="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
      />
      <aside
        className="bag-drawer search-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-drawer-title"
        hidden={!open}
      >
        <div className="drawer-header">
          <h2 id="search-drawer-title" className="drawer-title">
            {lang === 'en' ? 'Search the docs' : 'Rechercher dans la doc'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label={
              lang === 'en' ? 'Close search' : 'Fermer la recherche'
            }
            onClick={onClose}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="search-input-wrap">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'en'
                ? 'Keyword, C++ symbol, command (e.g. 0x00F0)...'
                : 'Mot-clé, symbole C++, commande (ex: 0x00F0)...'
            }
            className="search-input"
            aria-label={
              lang === 'en'
                ? 'Search documentation'
                : 'Rechercher dans la documentation'
            }
          />
          <div className="search-quick-row">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                className="search-quick-btn"
                onClick={() => setQuery(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="drawer-body">
          {hits.length === 0 ? (
            <div className="drawer-empty">
              <p>
                {lang === 'en'
                  ? `No chapter matches “${query}”.`
                  : `Aucun chapitre ne correspond à « ${query} ».`}
              </p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQuery('')}
              >
                {lang === 'en' ? 'Reset' : 'Réinitialiser'}
              </button>
            </div>
          ) : (
            <div className="search-results">
              {hits.map((hit) => (
                <button
                  key={`${hit.chapterId}-${hit.headingId ?? 'top'}`}
                  type="button"
                  className="search-result-item"
                  onClick={() => {
                    onSelectResult(hit.chapterId, hit.headingId);
                    onClose();
                  }}
                >
                  <div className="search-result-meta">
                    {CATEGORY_LABELS[lang][hit.category]}
                  </div>
                  <div className="search-result-title">{hit.chapterTitle}</div>
                  <div className="search-result-snippet">{hit.snippet}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
