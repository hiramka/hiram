import React, { useState } from 'react';
import { X, Award, ZoomIn } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { PORTFOLIO_DATA, CertificationItem } from '../data/portfolioData';
import { useDialogModal } from '../hooks/useDialogModal';
import { trackEvent } from '../utils/analytics';

export const EducationCerts: React.FC = () => {
  const certs = PORTFOLIO_DATA.certifications;
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const dialogRef = useDialogModal(Boolean(selectedCert), () => setSelectedCert(null));

  // Duplicated 4x for seamless infinite marquee loop
  const marqueeCerts = [...certs, ...certs, ...certs, ...certs];

  const handleOpenCert = (cert: CertificationItem) => {
    trackEvent('cert_preview_open', { certId: cert.id });
    setSelectedCert(cert);
  };

  return (
    <section id="education" className="py-16 border-t border-[#1e2e4a] overflow-hidden">
      <ScrollReveal>
        <div className="mb-8 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono tracking-widest text-slate-400 uppercase">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" />
              EDUCATION &amp; CERTIFICATIONS
            </span>
            <span className="text-[10px] text-slate-500">← Hover to pause • Click to inspect →</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-white">
            Always still learning.
          </h2>
        </div>
      </ScrollReveal>

      {/* Infinite Horizontal Auto-Scrolling Marquee Row */}
      <div className="relative w-full overflow-hidden mask-gradient-x py-2">
        <div className="animate-marquee-left flex gap-6">
          {marqueeCerts.map((c, idx) => (
            <button
              key={`${c.id}-${idx}`}
              type="button"
              onClick={() => handleOpenCert(c)}
              aria-label={`Inspect ${c.title} certificate from ${c.issuer}`}
              className="w-[300px] sm:w-[350px] flex-shrink-0 rounded-2xl bg-[#141d33] border border-[#1e2e4a] overflow-hidden shadow-xl hover:border-blue-500/60 transition-all group flex flex-col justify-between hover:-translate-y-1.5 duration-300 cursor-pointer text-left p-0"
            >
              {/* Top Preview Image with Overlay Tag */}
              <div className="relative h-44 w-full overflow-hidden bg-[#0d1424]">
                <img
                  src={c.imageUrl}
                  alt={c.title}
                  width={350}
                  height={176}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-md text-[11px] font-mono font-semibold bg-slate-950/85 text-slate-200 backdrop-blur-md border border-slate-800">
                  {c.issueDate}
                </span>
                <span className="absolute bottom-2.5 right-2.5 p-1.5 rounded-full bg-slate-950/80 text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity border border-slate-700">
                  <ZoomIn size={14} />
                </span>
              </div>

              {/* Bottom Card Content */}
              <div className="p-5 bg-[#141d33] space-y-2 flex-1 flex flex-col justify-between w-full">
                <div className="space-y-1.5">
                  <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#1e2d4a] text-blue-400 inline-block">
                    {c.badge}
                  </span>
                  <h3 className="text-sm font-bold font-display text-white group-hover:text-blue-400 transition-colors leading-snug">
                    {c.title}
                  </h3>
                </div>
                <p className="text-xs font-mono text-slate-400 pt-2 border-t border-[#1e2e4a]">
                  {c.issuer}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Certificate Lightbox Modal */}
      {selectedCert && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCert(null);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-lightbox-title"
            tabIndex={-1}
            className="modal-content p-6 sm:p-8 max-w-3xl relative outline-none"
          >
            <button
              type="button"
              onClick={() => setSelectedCert(null)}
              aria-label="Close certificate preview"
              className="absolute top-4 right-4 p-2 rounded-full bg-[#0d1424] border border-[#1e2e4a] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#1e2d4a] text-blue-400 border border-blue-500/30 inline-flex items-center gap-1.5">
                <Award size={14} /> {selectedCert.badge}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {selectedCert.issueDate}
              </span>
            </div>

            <h3
              id="cert-lightbox-title"
              className="text-xl sm:text-2xl font-bold font-display text-white mb-1"
            >
              {selectedCert.title}
            </h3>
            <p className="text-xs font-mono text-blue-400 mb-5">{selectedCert.issuer}</p>

            <div className="rounded-2xl overflow-hidden bg-[#0d1424] border border-[#1e2e4a] p-3 flex items-center justify-center">
              <img
                src={selectedCert.imageUrl}
                alt={`${selectedCert.title} certificate`}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
