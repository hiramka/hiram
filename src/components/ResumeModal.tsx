import React, { useState } from 'react';
import {
  ArrowLeft,
  Lightbulb,
  Copy,
  Check,
  Printer,
  Phone,
  Mail,
  Github,
  Linkedin,
  Instagram,
  MessageSquare,
  Award,
  GraduationCap,
  Code,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useDialogModal } from '../hooks/useDialogModal';
import { trackEvent } from '../utils/analytics';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode?: boolean;
  onToggleTheme?: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  darkMode = true,
  onToggleTheme,
}) => {
  const [copied, setCopied] = useState(false);
  const dialogRef = useDialogModal(isOpen, onClose);

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText(PORTFOLIO_DATA.personal.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPdf = () => {
    trackEvent('cv_print_export');
    window.print();
  };

  const experienceItems = PORTFOLIO_DATA.resume.experience;
  const accomplishments = PORTFOLIO_DATA.resume.accomplishments;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-100/95 dark:bg-[#070a13]/95 backdrop-blur-2xl text-slate-800 dark:text-slate-200 outline-none print:static print:inset-auto print:overflow-visible print:bg-white print:text-slate-900"
    >
      {/* Top Bar Header (Hidden when printing) */}
      <div className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#070a13]/90 backdrop-blur-md print:hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close resume"
          className="flex items-center gap-2 text-xs font-mono tracking-widest text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft size={16} /> BACK
        </button>

        <h2
          id="resume-modal-title"
          className="text-sm font-bold font-display text-slate-900 dark:text-white tracking-wide"
        >
          {PORTFOLIO_DATA.personal.name} — Official Curriculum Vitae
        </h2>

        <button
          type="button"
          onClick={onToggleTheme}
          disabled={!onToggleTheme}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 text-slate-400 hover:text-yellow-400 transition-colors cursor-pointer disabled:opacity-40"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <Lightbulb
            size={18}
            className={darkMode ? 'text-yellow-400 fill-yellow-400/20' : 'text-slate-500'}
          />
        </button>
      </div>

      {/* Main 2-Column Container */}
      <div
        id="printable-cv"
        className="max-w-6xl mx-auto min-h-[calc(100vh-65px)] grid grid-cols-1 md:grid-cols-[320px_1fr] print:min-h-0 print:grid-cols-[240px_1fr] print:bg-white"
      >
        {/* Left Column: Profile Card & Quick Actions */}
        <div className="p-8 border-r border-slate-800/80 space-y-6 flex flex-col items-center text-center bg-[#0a0f1d]/50 print:bg-white print:border-slate-200 print:p-6">
          {/* Avatar with Blue Cursor Indicator Badge */}
          <div className="relative w-36 h-36 mx-auto rounded-full p-1 border border-slate-700 print:w-28 print:h-28 print:border-slate-300">
            <img
              src="/images/me-small.jpg"
              alt={PORTFOLIO_DATA.personal.name}
              width={144}
              height={144}
              className="w-full h-full object-cover rounded-full"
            />
            <div className="absolute top-2 right-2 pointer-events-none transform translate-x-2 -translate-y-1 print:hidden">
              <svg className="w-7 h-7 text-[#2563eb] fill-current filter drop-shadow-md transform -rotate-12" viewBox="0 0 24 24">
                <path d="M3 3l7 18 3-7 7-3L3 3z" />
              </svg>
            </div>
          </div>

          {/* Name & Email */}
          <div className="space-y-1">
            <h1 className="text-xl font-bold font-display text-white print:text-slate-900">
              {PORTFOLIO_DATA.personal.name}
            </h1>
            <p className="text-xs font-mono text-slate-400 print:text-slate-600">
              {PORTFOLIO_DATA.personal.location} · {PORTFOLIO_DATA.personal.phoneDisplay}
            </p>
            <div className="flex items-center justify-center gap-1.5 text-xs font-mono text-slate-400 pt-1 print:text-slate-700">
              <span>{PORTFOLIO_DATA.personal.email}</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="hover:text-white transition-colors cursor-pointer print:hidden"
                title="Copy email address"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              </button>
            </div>
          </div>

          {/* Export / Print CV PDF Button */}
          <button
            type="button"
            onClick={handleExportPdf}
            className="w-full py-3 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-[#161d2f] dark:hover:bg-[#1e273e] text-white font-mono text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 border border-slate-700 shadow-xl transition-all cursor-pointer print:hidden"
          >
            <Printer size={14} /> PRINT / SAVE CV AS PDF
          </button>

          {/* Contact me on */}
          <div className="w-full space-y-2 pt-2 text-left print:hidden">
            <span className="text-[11px] font-mono text-slate-400 font-semibold block">
              Contact me on
            </span>
            <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-[#121929] border border-slate-800">
              <a
                href={`https://wa.me/${PORTFOLIO_DATA.personal.whatsappNumber}?text=${encodeURIComponent(PORTFOLIO_DATA.personal.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-1.5 px-3 rounded-full bg-[#00d084] text-slate-950 font-bold text-xs flex items-center justify-center gap-1 shadow-md hover:brightness-110 transition-all"
              >
                <MessageSquare size={13} className="fill-slate-950" /> W.app
              </a>
              <a
                href={`tel:${PORTFOLIO_DATA.personal.phoneHref}`}
                className="flex-1 py-1.5 px-3 rounded-full bg-[#1e293b] text-slate-200 font-bold text-xs flex items-center justify-center gap-1 hover:bg-slate-700 transition-colors"
              >
                <Phone size={13} /> Call
              </a>
              <a
                href={`mailto:${PORTFOLIO_DATA.personal.email}`}
                className="flex-1 py-1.5 px-3 rounded-full bg-[#0f172a] text-slate-200 font-bold text-xs flex items-center justify-center gap-1 border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                <Mail size={13} /> Email
              </a>
            </div>
          </div>

          {/* Follow me on */}
          <div className="w-full space-y-2 pt-2 text-left print:hidden">
            <span className="text-[11px] font-mono text-slate-400 font-semibold block">
              Follow me on
            </span>
            <div className="flex items-center gap-2">
              <a
                href={PORTFOLIO_DATA.personal.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                className="p-2.5 rounded-full bg-[#121929] border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
                title="GitHub Profile"
              >
                <Github size={16} />
              </a>
              <a
                href={PORTFOLIO_DATA.personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                className="p-2.5 rounded-full bg-[#121929] border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
                title="LinkedIn Profile"
              >
                <Linkedin size={16} />
              </a>
              <a
                href={PORTFOLIO_DATA.personal.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Profile"
                className="p-2.5 rounded-full bg-[#121929] border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
                title="Instagram Profile"
              >
                <Instagram size={16} />
              </a>
            </div>
          </div>

          {/* Print-only links list */}
          <div className="hidden print:block w-full text-left text-[11px] font-mono text-slate-700 space-y-1 pt-2 border-t border-slate-200">
            <div>GitHub: {PORTFOLIO_DATA.personal.githubHandle}</div>
            <div>LinkedIn: linkedin.com/in/hiramkaromo</div>
          </div>
        </div>

        {/* Right Column: Full CV, Accomplishments, Education & Skills */}
        <div className="p-8 sm:p-12 space-y-10 bg-[#070a13] print:bg-white print:p-6 print:space-y-6">
          {/* Professional Summary */}
          <div className="p-5 rounded-2xl bg-[#0d1526] border border-[#1e2d4a] space-y-2 print:bg-slate-50 print:border-slate-200 print:p-4">
            <h3 className="text-xs font-mono font-bold tracking-widest text-blue-400 uppercase print:text-blue-700">
              PROFESSIONAL SUMMARY
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed print:text-slate-700">
              {PORTFOLIO_DATA.resume.summary}
            </p>
          </div>

          {/* 1. WORK EXPERIENCE SECTION */}
          <div className="space-y-6 print:space-y-4">
            <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2 print:border-slate-200">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <h3 className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase print:text-slate-700">
                WORK EXPERIENCE
              </h3>
            </div>

            <div className="space-y-8 print:space-y-4">
              {experienceItems.map((item, idx) => (
                <div key={idx} className="relative pl-6 border-l-2 border-slate-800 space-y-2 group print:border-slate-300">
                  <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-[#070a13] group-hover:scale-125 transition-transform print:ring-white" />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h4 className="text-base font-bold font-display text-white print:text-slate-900">
                      {item.role}
                    </h4>
                    <span className="text-xs font-mono text-slate-500 print:text-slate-600">
                      {item.period}
                    </span>
                  </div>

                  <div className="text-xs font-mono text-blue-400 font-semibold print:text-blue-700">
                    {item.company}
                  </div>

                  <ul className="space-y-1.5 pt-2 text-xs text-slate-300 leading-relaxed print:text-slate-700">
                    {item.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-400 font-bold select-none print:text-blue-700">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* 2. CERTIFICATIONS & EDUCATION */}
          <div className="space-y-4">
            <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2 print:border-slate-200">
              <GraduationCap size={14} className="text-emerald-400 print:text-emerald-700" />
              <h3 className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase print:text-slate-700">
                CERTIFICATIONS &amp; EDUCATION
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:gap-3">
              {PORTFOLIO_DATA.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-2xl bg-[#0d1526] border border-[#1e2d4a] flex items-start gap-3 print:bg-slate-50 print:border-slate-200 print:p-3"
                >
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0 print:text-emerald-800 print:bg-emerald-100 print:border-emerald-300">
                    {cert.badge}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-white print:text-slate-900">{cert.title}</h4>
                    <p className="text-[11px] text-slate-400 print:text-slate-600">{cert.issuer}</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-1">{cert.issueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. HONORS & ACCOMPLISHMENTS */}
          <div className="space-y-4">
            <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2 print:border-slate-200">
              <Award size={14} className="text-yellow-400 print:text-amber-600" />
              <h3 className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase print:text-slate-700">
                HONORS &amp; ACCOMPLISHMENTS
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:gap-3">
              {accomplishments.map((acc, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#0d1526] border border-[#1e2d4a] space-y-2 print:bg-slate-50 print:border-slate-200 print:p-3"
                >
                  <h4 className="text-xs font-bold font-mono text-white leading-snug print:text-slate-900">
                    {acc.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed print:text-slate-700">
                    {acc.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4. TECHNICAL SKILLS & STACK */}
          <div className="space-y-3">
            <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2 print:border-slate-200">
              <Code size={14} className="text-cyan-400 print:text-cyan-700" />
              <h3 className="text-xs font-mono font-bold tracking-widest text-slate-400 uppercase print:text-slate-700">
                CORE TECHNICAL STACK &amp; TOOLS
              </h3>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {PORTFOLIO_DATA.technologies.map((tech, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-[#0e1628] border border-slate-800 text-slate-300 font-mono text-xs font-semibold flex items-center gap-1.5 hover:border-slate-600 transition-colors print:bg-slate-50 print:border-slate-300 print:text-slate-800"
                >
                  <span className="text-xs">{tech.badge}</span>
                  <span>{tech.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
