import React from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

export const AboutTech: React.FC<{ onOpenCerts: () => void }> = ({ onOpenCerts }) => {
  const technologies = PORTFOLIO_DATA.technologies;
  const col1 = technologies.filter((_, idx) => idx % 3 === 0);
  const col2 = technologies.filter((_, idx) => idx % 3 === 1);
  const col3 = technologies.filter((_, idx) => idx % 3 === 2);

  // Tripled lists for seamless 33.333% looping
  const marqueeCol1 = [...col1, ...col1, ...col1];
  const marqueeCol2 = [...col2, ...col2, ...col2];
  const marqueeCol3 = [...col3, ...col3, ...col3];

  return (
    <section id="about" className="py-16 border-t border-[#1e2e4a]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Side: About Me */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-slate-400 uppercase">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            LITTLE ABOUT ME
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-white leading-tight">
            Still early, already shipping what I build.
          </h2>

          <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
            I'm a full stack developer based in Nairobi — founder of <strong className="text-slate-900 dark:text-white">Ascendancy Solutions</strong>, where I build AI automations and MVPs for people who need something shipped, not just demoed. Outside of client work, I go deep on systems programming and database internals for the sake of understanding how the tools I use every day actually work.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#contact"
              className="px-6 py-3 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs shadow-lg hover:opacity-90 transition-transform hover:scale-105"
            >
              MORE ABOUT ME
            </a>
            <button
              type="button"
              onClick={onOpenCerts}
              className="px-6 py-3 rounded-full bg-slate-100 border border-slate-300 text-slate-900 hover:bg-slate-200 dark:bg-[#10172a] dark:border-[#223252] dark:text-white font-bold text-xs shadow-lg dark:hover:bg-[#16223d] transition-transform hover:scale-105 cursor-pointer"
            >
              EDUCATION &amp; CERTS
            </button>
          </div>
        </div>

        {/* Right Side: 3-Column Dual-Direction Infinite Vertical Marquee Container */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono tracking-widest text-slate-400 uppercase">
            <span>TECH I WORK WITH</span>
            <span className="text-[10px] text-slate-500">Hover to pause</span>
          </div>

          {/* Marquee Wrapper with Top/Bottom Gradient Mask */}
          <div className="h-[430px] overflow-hidden mask-gradient-y rounded-2xl bg-[#0a1120]/70 border border-[#1e2e4a] p-3 backdrop-blur-xl relative">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 h-full">
              {/* Column 1: Scrolls UP ↑ */}
              <div className="overflow-hidden">
                <div className="animate-marquee-up">
                  {marqueeCol1.map((tech, idx) => (
                    <div
                      key={`col1-${idx}`}
                      className="p-3 rounded-xl bg-[#121a2d] border border-[#1e2e4a] flex items-center gap-2.5 hover:border-blue-500/60 transition-all group cursor-pointer shadow-md hover:scale-[1.02]"
                    >
                      <span className={`text-sm font-black font-mono ${tech.color}`}>
                        {tech.badge}
                      </span>
                      <span className="text-xs font-bold font-mono text-slate-300 group-hover:text-white transition-colors">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2: Scrolls DOWN ↓ (Opposite Direction) */}
              <div className="overflow-hidden">
                <div className="animate-marquee-down">
                  {marqueeCol2.map((tech, idx) => (
                    <div
                      key={`col2-${idx}`}
                      className="p-3 rounded-xl bg-[#121a2d] border border-[#1e2e4a] flex items-center gap-2.5 hover:border-emerald-500/60 transition-all group cursor-pointer shadow-md hover:scale-[1.02]"
                    >
                      <span className={`text-sm font-black font-mono ${tech.color}`}>
                        {tech.badge}
                      </span>
                      <span className="text-xs font-bold font-mono text-slate-300 group-hover:text-white transition-colors">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 3: Scrolls UP ↑ (Same direction as Column 1) */}
              <div className="overflow-hidden hidden sm:block">
                <div className="animate-marquee-up">
                  {marqueeCol3.map((tech, idx) => (
                    <div
                      key={`col3-${idx}`}
                      className="p-3 rounded-xl bg-[#121a2d] border border-[#1e2e4a] flex items-center gap-2.5 hover:border-cyan-500/60 transition-all group cursor-pointer shadow-md hover:scale-[1.02]"
                    >
                      <span className={`text-sm font-black font-mono ${tech.color}`}>
                        {tech.badge}
                      </span>
                      <span className="text-xs font-bold font-mono text-slate-300 group-hover:text-white transition-colors">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
