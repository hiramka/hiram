import React, { useState, useRef, useEffect } from 'react';
import { X, Terminal as TerminalIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import { web3Socket } from '../utils/web3Socket';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useDialogModal } from '../hooks/useDialogModal';

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandLog {
  cmd: string;
  output: React.ReactNode;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({ isOpen, onClose }) => {
  const { personal, projects, skillCategories } = PORTFOLIO_DATA;
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<CommandLog[]>([
    {
      cmd: 'welcome',
      output: (
        <div>
          <p className="text-emerald-400 font-bold">{personal.name} Interactive Shell v2.4.0</p>
          <p className="text-gray-400 text-xs mt-1">
            Type <span className="text-yellow-300 font-bold">'help'</span> to see available commands.
          </p>
        </div>
      ),
    },
  ]);

  const [matrixMode, setMatrixMode] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const dialogRef = useDialogModal(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isOpen]);

  if (!isOpen) return null;

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCmd = input.trim().toLowerCase();
    if (!cleanCmd) return;

    let outputNode: React.ReactNode = null;

    switch (cleanCmd) {
      case 'help':
        outputNode = (
          <div className="space-y-1 text-xs">
            <p className="text-yellow-300 font-bold">Available Commands:</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">whoami</span> — Display engineer bio & profile</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">projects</span> — List shipped production projects</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">skills</span> — Display tech stack matrix</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">web3</span> — Inspect live Binance WebSocket ticker ⚡</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">contact</span> — Get direct contact channels</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">matrix</span> — Toggle digital rain mode 🕶️</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">sudo hire</span> — Hire {personal.name} 🎉</p>
            <p><span className="text-emerald-400 w-24 inline-block font-bold">clear</span> — Clear terminal output</p>
          </div>
        );
        break;

      case 'whoami':
        outputNode = (
          <div className="text-xs space-y-1">
            <p className="text-blue-400 font-bold">{personal.name} ({personal.title})</p>
            <p className="text-gray-300">Location: {personal.location} 🇰🇪 · {personal.yearsOfExperience}</p>
            <p className="text-gray-300">{personal.bio}</p>
          </div>
        );
        break;

      case 'projects':
        outputNode = (
          <div className="text-xs space-y-1">
            <p className="text-purple-400 font-bold">🚀 Shipped Projects:</p>
            {projects.map((project, idx) => (
              <p key={project.id}>
                {idx + 1}. <span className="text-emerald-400 font-bold">{project.title}</span> — {project.tagline}
              </p>
            ))}
          </div>
        );
        break;

      case 'skills':
        outputNode = (
          <div className="text-xs space-y-1">
            <p className="text-cyan-400 font-bold">🛠 Tech Stack:</p>
            {skillCategories.map((cat) => (
              <p key={cat.id}>
                {cat.shortLabel}: {cat.skills.join(', ')}
              </p>
            ))}
          </div>
        );
        break;

      case 'web3':
      case 'socket':
      case 'web3socket': {
        const data = web3Socket.getData();
        const isOnline = data.status === 'connected';
        outputNode = (
          <div className="text-xs space-y-1.5 font-mono p-2.5 rounded-xl bg-[#0b1329] border border-emerald-500/40 text-emerald-300 shadow-lg">
            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-1">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
                ⚡ {data.source.toUpperCase()}:
              </span>
              <span className="text-[10px] text-slate-400">
                Handshake: {data.latencyMs !== null ? `${data.latencyMs}ms` : 'N/A'}
              </span>
            </div>
            <p>
              • Socket Status:{' '}
              <span className={`font-bold uppercase ${isOnline ? 'text-emerald-400' : 'text-amber-300'}`}>
                {data.status}
              </span>
            </p>
            <p>
              • ETH/USDT Spot:{' '}
              <span className="text-white font-bold">
                {data.ethPrice ? `$${data.ethPrice}` : 'Waiting for stream...'}
              </span>
            </p>
            <p>
              • SOL/USDT Spot:{' '}
              <span className="text-sky-300 font-bold">
                {data.solPrice ? `$${data.solPrice}` : 'Waiting for stream...'}
              </span>
            </p>
            <p className="text-[10px] text-slate-400 pt-0.5 border-t border-slate-800">
              Source: {data.source} • Last tick: {data.lastUpdated ?? 'No ticks received yet'}
            </p>
          </div>
        );
        break;
      }

      case 'contact':
        outputNode = (
          <div className="text-xs space-y-1">
            <p className="text-emerald-400 font-bold">📬 Reach Out:</p>
            <p>
              Email:{' '}
              <a href={`mailto:${personal.email}`} className="underline text-blue-400">
                {personal.email}
              </a>
            </p>
            <p>WhatsApp / Phone: {personal.phoneDisplay}</p>
            <p>
              GitHub:{' '}
              <a href={personal.github} target="_blank" rel="noopener noreferrer" className="underline text-blue-400">
                {personal.githubHandle}
              </a>
            </p>
          </div>
        );
        break;

      case 'matrix':
        setMatrixMode(!matrixMode);
        outputNode = (
          <p className="text-emerald-400 font-mono">
            Matrix digital rain {matrixMode ? 'disabled' : 'activated'} 🟢
          </p>
        );
        break;

      case 'sudo hire':
      case 'hire':
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
        outputNode = (
          <div className="text-xs p-2 rounded bg-emerald-950 border border-emerald-500 text-emerald-300 font-bold">
            🎉 EXCELLENT DECISION! Let's build something extraordinary together. Email: {personal.email}
          </div>
        );
        break;

      case 'clear':
        setLogs([]);
        setInput('');
        return;

      default:
        outputNode = (
          <p className="text-red-400 text-xs">
            command not found: '{cleanCmd}'. Type <span className="text-yellow-300 font-bold">'help'</span> for list of commands.
          </p>
        );
        break;
    }

    setLogs((prev) => [...prev, { cmd: input, output: outputNode }]);
    setInput('');
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terminal-modal-title"
        tabIndex={-1}
        className="modal-content terminal-window overflow-hidden border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl outline-none"
      >
        {/* Header */}
        <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Close terminal"
                className="w-3 h-3 rounded-full bg-red-500 inline-block cursor-pointer"
                onClick={onClose}
              />
              <span className="w-3 h-3 rounded-full bg-yellow-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
            </div>
            <span
              id="terminal-modal-title"
              className="text-xs font-mono text-slate-400 flex items-center gap-1.5 ml-2"
            >
              <TerminalIcon size={14} className="text-emerald-400" /> {personal.handle}@dev-machine:~
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Terminal Body */}
        <div className={`p-5 font-mono text-sm h-[360px] overflow-y-auto space-y-4 ${matrixMode ? 'bg-black text-emerald-400' : 'bg-slate-950'}`}>
          {logs.map((log, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="text-emerald-400 font-bold">{personal.handle}@dev:~$</span>
                <span>{log.cmd}</span>
              </div>
              <div className="pl-4">{log.output}</div>
            </div>
          ))}

          {/* Prompt Form */}
          <form onSubmit={handleCommand} className="flex items-center gap-2 pt-2">
            <span className="text-emerald-400 font-bold text-xs">{personal.handle}@dev:~$</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type command ('help', 'projects', 'sudo hire')..."
              className="flex-1 bg-transparent border-none outline-none text-xs text-white font-mono placeholder-slate-600"
              autoFocus
            />
          </form>
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
};
