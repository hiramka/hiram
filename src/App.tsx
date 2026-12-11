import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Dock } from './components/Dock';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { CommunityImpact } from './components/CommunityImpact';
import { AboutTech } from './components/AboutTech';
import { EducationCerts } from './components/EducationCerts';
import { TicTacToeSection } from './components/TicTacToeSection';
import { Skills } from './components/Skills';
import { Writing } from './components/Writing';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingControls } from './components/FloatingControls';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Folder, X, ExternalLink } from 'lucide-react';
import { PORTFOLIO_DATA } from './data/portfolioData';
import { useDialogModal } from './hooks/useDialogModal';
import { trackEvent } from './utils/analytics';

// Lazy load heavy interactive modal overlays for maximum initial page load speed
const TerminalModal = lazy(() => import('./components/TerminalModal').then(m => ({ default: m.TerminalModal })));
const MiniGameModal = lazy(() => import('./components/MiniGameModal').then(m => ({ default: m.MiniGameModal })));
const ContactModal = lazy(() => import('./components/ContactModal').then(m => ({ default: m.ContactModal })));
const ResumeModal = lazy(() => import('./components/ResumeModal').then(m => ({ default: m.ResumeModal })));

const SECTION_TO_DOCK_MAP: Record<string, string> = {
  home: 'home',
  projects: 'projects',
  experience: 'experience',
  about: 'about',
  education: 'about',
  playground: 'skills',
  skills: 'skills',
  writing: 'writing',
  contact: 'contact',
};

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  // Modals state
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [miniGameOpen, setMiniGameOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  const folderDialogRef = useDialogModal(folderOpen, () => setFolderOpen(false));

  useEffect(() => {
    const sectionIds = Object.keys(SECTION_TO_DOCK_MAP);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = '';
        let bestRatio = 0;
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(SECTION_TO_DOCK_MAP[bestId] ?? bestId);
        }
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const handleNavigate = (sectionId: string) => {
    setActiveSection(SECTION_TO_DOCK_MAP[sectionId] ?? sectionId);
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const openContact = () => {
    trackEvent('contact_modal_open');
    setContactOpen(true);
  };

  const openResume = () => {
    trackEvent('resume_modal_open');
    setResumeOpen(true);
  };

  const openTerminal = () => {
    trackEvent('terminal_modal_open');
    setTerminalOpen(true);
  };

  const openMiniGame = () => {
    trackEvent('minigame_modal_open');
    setMiniGameOpen(true);
  };

  return (
    <div className={`min-h-screen bg-blueprint transition-colors duration-300 ${darkMode ? 'dark' : 'light'}`}>
      {/* Top Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Interactive Glowing Cursor Follower */}
      <CustomCursor />

      <div className={`flex min-h-screen ${resumeOpen ? 'print:hidden' : ''}`}>
        {/* Vertical Left Navigation Dock */}
        <Dock
          activeSection={activeSection}
          onNavigate={handleNavigate}
          onOpenResume={openResume}
        />

        {/* Main Content Container */}
        <main className="flex-1 ml-0 md:ml-24 px-3 sm:px-8 py-4 pb-24 md:pb-8 max-w-7xl w-full overflow-x-clip">
          <Hero
            onOpenContact={openContact}
            onOpenMiniGame={openMiniGame}
            onOpenResume={openResume}
            onOpenTerminal={openTerminal}
            onOpenFolder={() => setFolderOpen(true)}
            darkMode={darkMode}
            onToggleTheme={toggleTheme}
          />

          <Projects />
          <CommunityImpact />
          <AboutTech onOpenCerts={() => handleNavigate('education')} />
          <EducationCerts />
          <TicTacToeSection />
          <Skills />
          <Writing />
          <ContactSection onOpenContactModal={openContact} />
          <Footer />
        </main>
      </div>

      {/* Floating Bottom Right Controls Pill */}
      <div className={resumeOpen ? 'print:hidden' : ''}>
        <FloatingControls
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
        />
      </div>

      {/* Modals & Interactive Overlays (Lazy Loaded) */}
      <ErrorBoundary fallbackTitle="Failed to load interactive dialog">
        <Suspense fallback={null}>
          <TerminalModal
            isOpen={terminalOpen}
            onClose={() => setTerminalOpen(false)}
          />

          <MiniGameModal
            isOpen={miniGameOpen}
            onClose={() => setMiniGameOpen(false)}
          />

          <ContactModal
            isOpen={contactOpen}
            onClose={() => setContactOpen(false)}
          />

          <ResumeModal
            isOpen={resumeOpen}
            onClose={() => setResumeOpen(false)}
            darkMode={darkMode}
            onToggleTheme={toggleTheme}
          />
        </Suspense>
      </ErrorBoundary>

      {/* Quick Folder Drawer */}
      {folderOpen && (
        <div
          className="modal-overlay print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFolderOpen(false);
          }}
        >
          <div
            ref={folderDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="folder-modal-title"
            tabIndex={-1}
            className="modal-content p-6 max-w-lg relative outline-none"
          >
            <button
              type="button"
              onClick={() => setFolderOpen(false)}
              aria-label="Close project files directory"
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-4 text-blue-400 font-mono text-xs font-bold uppercase">
              <Folder size={18} /> Quick Project Files
            </div>

            <h3
              id="folder-modal-title"
              className="text-xl font-bold font-display text-white mb-4"
            >
              Shipped Projects Directory
            </h3>

            <div className="space-y-3">
              {PORTFOLIO_DATA.projects.map((project) => {
                const targetUrl = project.liveUrl || project.githubUrl;
                return (
                  <div key={project.id} className="p-3 rounded-xl bg-[#121a2d] border border-[#1e2e4a] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold font-mono text-blue-400">{project.folderSlug}</div>
                      <div className="text-xs text-slate-400">{project.tagline}</div>
                    </div>
                    {targetUrl && (
                      <a
                        href={targetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title}`}
                        className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors shrink-0"
                        title={project.liveUrl ? 'Open Live Demo' : 'Open GitHub Repository'}
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
