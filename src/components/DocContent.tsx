import {
  CATEGORY_LABELS,
  DocChapter,
  getDocChapters,
  Lang,
} from '../data/docsData';
import { CodeBlock } from './CodeBlock';
import { CmakeSelector, ProtocolBuilder } from './ProtocolBuilder';

interface DocContentProps {
  chapter: DocChapter;
  lang: Lang;
  onSelectChapter: (id: string) => void;
}

export function DocContent({
  chapter,
  lang,
  onSelectChapter,
}: DocContentProps) {
  const chapters = getDocChapters(lang);
  const currentIdx = chapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = currentIdx > 0 ? chapters[currentIdx - 1] : null;
  const nextChapter =
    currentIdx >= 0 && currentIdx < chapters.length - 1
      ? chapters[currentIdx + 1]
      : null;

  return (
    <article className="doc-article" aria-labelledby={`doc-title-${chapter.id}`}>
      <header className="doc-article-header">
        <div className="doc-meta-line">
          <span>{CATEGORY_LABELS[lang][chapter.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{chapter.sourceFile}</span>
          <span aria-hidden="true">·</span>
          <span>
            {chapter.readTime} {lang === 'en' ? 'read' : 'de lecture'}
          </span>
        </div>
        <h2 id={`doc-title-${chapter.id}`} className="doc-article-title">
          {chapter.title}
        </h2>
        <p className="doc-article-sub">{chapter.subtitle}</p>
      </header>

      <div className="doc-article-body">
        {chapter.blocks.map((block, idx) => {
          switch (block.type) {
            case 'h2':
              return (
                <h3 key={`${block.id}-${idx}`} id={block.id} className="doc-h2">
                  {block.text}
                </h3>
              );
            case 'h3':
              return (
                <h4 key={`${block.id}-${idx}`} id={block.id} className="doc-h3">
                  {block.text}
                </h4>
              );
            case 'p':
              return (
                <p key={idx} className="doc-p">
                  {block.text}
                </p>
              );
            case 'list':
              return (
                <ul key={idx} className="doc-list">
                  {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );
            case 'code':
              return (
                <CodeBlock
                  key={idx}
                  code={block.code}
                  language={block.language}
                  filename={block.filename}
                  lang={lang}
                />
              );
            case 'table':
              return (
                <div key={idx} className="doc-table-wrap">
                  <table className="doc-table">
                    <thead>
                      <tr>
                        {block.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            case 'callout':
              return (
                <aside key={idx} className="doc-callout">
                  <div className="doc-callout-title">{block.title}</div>
                  <p className="doc-callout-text">{block.text}</p>
                </aside>
              );
            case 'widget':
              return block.kind === 'protocol-builder' ? (
                <ProtocolBuilder key={idx} lang={lang} />
              ) : (
                <CmakeSelector key={idx} lang={lang} />
              );
            default:
              return null;
          }
        })}
      </div>

      <nav
        className="doc-pager"
        aria-label={
          lang === 'en' ? 'Chapter navigation' : 'Navigation entre chapitres'
        }
      >
        {prevChapter ? (
          <button
            type="button"
            className="doc-pager-btn is-prev"
            onClick={() => onSelectChapter(prevChapter.id)}
          >
            <span className="doc-pager-dir">
              {lang === 'en' ? 'Previous' : 'Précédent'}
            </span>
            <span className="doc-pager-name">{prevChapter.title}</span>
          </button>
        ) : (
          <div />
        )}
        {nextChapter ? (
          <button
            type="button"
            className="doc-pager-btn is-next"
            onClick={() => onSelectChapter(nextChapter.id)}
          >
            <span className="doc-pager-dir">
              {lang === 'en' ? 'Next' : 'Suivant'}
            </span>
            <span className="doc-pager-name">{nextChapter.title}</span>
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
}
