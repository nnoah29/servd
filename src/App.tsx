import { useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import {
  CATEGORY_LABELS,
  DocCategory,
  getDocChapters,
  Lang,
} from './data/docsData';
import { DocContent } from './components/DocContent';
import { SearchDrawer } from './components/SearchDrawer';

const DOC_CATEGORIES: DocCategory[] = ['Démarrage', 'Guides', 'Référence'];

const UI_COPY = {
  fr: {
    pageTitle: 'servd - Documentation du framework serveur M2M C++20',
    homeAria: 'Accueil servd',
    navAria: 'Navigation principale',
    navStart: 'Démarrage',
    navGuides: 'Guides',
    navProtocol: 'Protocole',
    navArchitecture: 'Architecture',
    navReference: 'Référence',
    githubAria: 'Voir servd sur GitHub',
    githubTitle: 'Dépôt GitHub',
    langAria: 'Choisir la langue',
    themeAria: 'Basculer le thème clair ou sombre',
    themeTitle: 'Basculer le thème',
    searchBtn: 'Rechercher',
    docsTitle: 'Guides & Documentation',
    docsSub:
      'servd sert à construire le serveur qui fait communiquer vos machines et vos services. Chaque appareil se connecte au serveur pour envoyer des données, recevoir des commandes et publier des événements en temps réel. Le framework fournit les échanges réseau, l’authentification, les sessions et le chiffrement : votre application définit ce que les appareils doivent faire, sans réécrire toute la plomberie serveur.',
    filterChapters: 'Filtrer les chapitres (⌘K)',
    activeChapter: 'Chapitre actif',
    tocSidebarAria: 'Sommaire de la documentation',
    onThisPage: 'Sur cette page',
    footerTag: 'Des serveurs rapides, sans effort',
    footerCopy: 'Licence MIT · © 2026',
    footerAuthor: 'Noah',
  },
  en: {
    pageTitle: 'servd - C++20 M2M Server Framework Documentation',
    homeAria: 'servd home',
    navAria: 'Main navigation',
    navStart: 'Quick Start',
    navGuides: 'Guides',
    navProtocol: 'Protocol',
    navArchitecture: 'Architecture',
    navReference: 'Reference',
    githubAria: 'View servd on GitHub',
    githubTitle: 'GitHub repository',
    langAria: 'Select language',
    themeAria: 'Toggle light or dark theme',
    themeTitle: 'Toggle theme',
    searchBtn: 'Search',
    docsTitle: 'Guides & Documentation',
    docsSub:
      'servd helps you build the server that lets your machines and services communicate. Each device connects to the server to send data, receive commands, and publish events in real time. The framework provides networking, authentication, sessions, and encryption, so your application can define what devices do without rebuilding the server plumbing.',
    filterChapters: 'Filter chapters (⌘K)',
    activeChapter: 'Active chapter',
    tocSidebarAria: 'Documentation contents',
    onThisPage: 'On this page',
    footerTag: 'Fast servers, zero friction',
    footerCopy: 'MIT License · © 2026',
    footerAuthor: 'Noah',
  },
} as const;

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lang, setLang] = useState<Lang>('en');
  const [activeChapterId, setActiveChapterId] = useState<string>('overview');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const docsSectionRef = useRef<HTMLElement | null>(null);

  const t = UI_COPY[lang];
  const chapters = useMemo(() => getDocChapters(lang), [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = UI_COPY[lang].pageTitle;
  }, [lang]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let rafId = 0;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (x: number) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
        smoothWheel: true,
      });
      const tick = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      cleanupHeroGl();
      lenis?.destroy();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const navigateToChapter = (chapterId: string, headingId?: string) => {
    setActiveChapterId(chapterId);
    window.setTimeout(() => {
      if (headingId) {
        const el = document.getElementById(headingId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      docsSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? chapters[0],
    [chapters, activeChapterId]
  );

  const chapterHeadings = useMemo(
    () =>
      activeChapter.blocks.filter(
        (b): b is { type: 'h2'; id: string; text: string } => b.type === 'h2'
      ),
    [activeChapter]
  );

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label={t.homeAria}>
            <span className="brand-wordmark">servd</span>
          </a>

          <nav className="header-nav" aria-label={t.navAria}>
            <a
              href="#documentation"
              className="nav-link"
              onClick={() => navigateToChapter('getting-started')}
            >
              {t.navStart}
            </a>
            <a
              href="#documentation"
              className="nav-link"
              onClick={() => navigateToChapter('commands')}
            >
              {t.navGuides}
            </a>
            <a
              href="#documentation"
              className="nav-link"
              onClick={() => navigateToChapter('protocol')}
            >
              {t.navProtocol}
            </a>
            <a
              href="#documentation"
              className="nav-link"
              onClick={() => navigateToChapter('architecture')}
            >
              {t.navArchitecture}
            </a>
            <a
              href="#documentation"
              className="nav-link"
              onClick={() => navigateToChapter('api-reference')}
            >
              {t.navReference}
            </a>
          </nav>

          <div className="header-actions">
            <div className="lang-switch" role="group" aria-label={t.langAria}>
              <button
                type="button"
                className={`lang-btn${lang === 'fr' ? ' is-active' : ''}`}
                aria-pressed={lang === 'fr'}
                onClick={() => setLang('fr')}
              >
                FR
              </button>
              <button
                type="button"
                className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            <a
              href="https://github.com/nnoah29/servd"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm header-github-btn"
              aria-label={t.githubAria}
              title={t.githubTitle}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0.297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span className="github-label">GitHub</span>
            </a>

            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label={t.themeAria}
              title={t.themeTitle}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="128" cy="128" r="56" stroke="currentColor" strokeWidth="18" />
                <line x1="128" y1="24" x2="128" y2="44" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="128" y1="212" x2="128" y2="232" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="24" y1="128" x2="44" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="212" y1="128" x2="232" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="54" x2="68" y2="68" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="188" x2="202" y2="202" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="54" y1="202" x2="68" y2="188" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
                <line x1="188" y1="68" x2="202" y2="54" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              </svg>
              <svg
                id="theme-icon-moon"
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setSearchOpen(true)}
            >
              <span>{t.searchBtn}</span>
              <span className="kbd-hint">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Minimal Compact Hero with WebGL2 Contour Background & Giant Wordmark */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-shell">
            <div className="hero-wordmark-row">
              <h1 className="hero-wordmark-giant">servd</h1>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive Documentation & Guides */}
        <section id="documentation" ref={docsSectionRef} className="docs-section">
          <div className="container">
            <div className="docs-header-bar">
              <h2 className="section-title">{t.docsTitle}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm docs-filter-button-mobile"
                onClick={() => setSearchOpen(true)}
              >
                {t.filterChapters}
              </button>
            </div>
            <p className="section-sub">{t.docsSub}</p>

            <div className="docs-mobile-select-wrap">
              <label htmlFor="mobile-chapter-select" className="doc-meta-line">
                {t.activeChapter}
              </label>
              <select
                id="mobile-chapter-select"
                className="docs-mobile-select"
                value={activeChapter.id}
                onChange={(e) => navigateToChapter(e.target.value)}
              >
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {CATEGORY_LABELS[lang][ch.category]} - {ch.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="docs-layout">
              <aside className="docs-sidebar" aria-label={t.tocSidebarAria}>
                {DOC_CATEGORIES.map((category) => (
                  <div key={category}>
                    <div className="docs-nav-group-title">
                      {CATEGORY_LABELS[lang][category]}
                    </div>
                    <div className="docs-nav-list">
                      {chapters
                        .filter((ch) => ch.category === category)
                        .map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            className={`docs-nav-btn${
                              ch.id === activeChapter.id ? ' is-active' : ''
                            }`}
                            onClick={() => navigateToChapter(ch.id)}
                          >
                            <span>{ch.title}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </aside>

              <div className="docs-main">
                <DocContent
                  chapter={activeChapter}
                  lang={lang}
                  onSelectChapter={(id) => navigateToChapter(id)}
                />
              </div>

              <aside className="docs-toc" aria-label={t.onThisPage}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm docs-filter-button"
                  onClick={() => setSearchOpen(true)}
                >
                  {t.filterChapters}
                </button>
                <div className="docs-toc-content">
                  <div className="docs-toc-title">{t.onThisPage}</div>
                  <nav className="docs-toc-list">
                    {chapterHeadings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className="docs-toc-link"
                      >
                        {h.text}
                      </a>
                    ))}
                  </nav>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">servd</span>
          <span className="footer-tag">{t.footerTag}</span>
          <span className="footer-copy">
            {t.footerCopy}{' '}
            <a href="https://toffanoah.com/en">{t.footerAuthor}</a>
          </span>
        </div>
      </footer>

      <SearchDrawer
        open={searchOpen}
        lang={lang}
        onClose={() => setSearchOpen(false)}
        onSelectResult={navigateToChapter}
      />
    </>
  );
}
