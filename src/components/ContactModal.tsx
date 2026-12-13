import React, { useState, useCallback } from 'react';
import {
  X,
  Send,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useDialogModal } from '../hooks/useDialogModal';
import { trackEvent } from '../utils/analytics';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

const INITIAL_FORM = {
  name: '',
  email: '',
  projectType: 'Web Development',
  message: '',
  website: '',
};

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleClose = useCallback(() => {
    setStatus('idle');
    setErrorMessage('');
    onClose();
  }, [onClose]);

  const dialogRef = useDialogModal(isOpen, handleClose);

  if (!isOpen) return null;

  const mailtoHref = `mailto:${PORTFOLIO_DATA.personal.email}?subject=${encodeURIComponent(
    `[${form.projectType}] Inquiry from ${form.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
  )}`;

  const submitForm = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not send your message right now.');
      }

      setStatus('success');
      trackEvent('contact_submit_success', { category: form.projectType });
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Network error while sending your message.';
      setStatus('error');
      setErrorMessage(message);
      trackEvent('contact_submit_error', { reason: message.slice(0, 80) });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setStatus('idle');
    setErrorMessage('');
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        tabIndex={-1}
        className="modal-content p-6 sm:p-8 relative outline-none"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close contact dialog"
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-2 text-blue-400 font-mono text-xs font-bold uppercase">
          <Mail size={16} /> CONTACT &amp; CONSULTING
        </div>

        <h2
          id="contact-modal-title"
          className="text-3xl font-bold font-display text-white mb-2"
        >
          Let's build something <span className="font-serif italic text-blue-400">thoughtful</span> together.
        </h2>
        <p className="text-sm text-slate-300 mb-6">
          Have a product to ship, a role to discuss, or an architecture question? Send a message below.
        </p>

        {/* Quick Contact Buttons */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <a
            href={`https://wa.me/${PORTFOLIO_DATA.personal.whatsappNumber}?text=${encodeURIComponent(PORTFOLIO_DATA.personal.whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 rounded-xl bg-[#121a2d] border border-[#223252] text-emerald-400 text-xs font-bold font-mono flex items-center justify-center gap-1.5 hover:border-emerald-500 transition-colors"
          >
            <MessageSquare size={16} /> WhatsApp
          </a>

          <a
            href={`tel:${PORTFOLIO_DATA.personal.phoneHref}`}
            className="p-3 rounded-xl bg-[#121a2d] border border-[#223252] text-blue-400 text-xs font-bold font-mono flex items-center justify-center gap-1.5 hover:border-blue-500 transition-colors"
          >
            <Phone size={16} /> Call
          </a>

          <a
            href={`mailto:${PORTFOLIO_DATA.personal.email}`}
            className="p-3 rounded-xl bg-[#121a2d] border border-[#223252] text-purple-400 text-xs font-bold font-mono flex items-center justify-center gap-1.5 hover:border-purple-500 transition-colors"
          >
            <Mail size={16} /> Email
          </a>
        </div>

        {status === 'success' ? (
          <div className="p-8 rounded-2xl bg-emerald-950/60 border border-emerald-800 text-center space-y-4">
            <CheckCircle2 size={48} className="text-emerald-400 mx-auto" />
            <h3 className="text-xl font-bold text-white">Message Sent!</h3>
            <p className="text-xs text-emerald-300">
              Thank you {form.name}! Your inquiry has been delivered and Hiram will respond within 24 hours.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-full bg-[#121a2d] border border-emerald-700 text-emerald-200 text-xs font-mono font-bold hover:bg-[#18233d] cursor-pointer"
              >
                Send Another
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Honeypot field hidden from human visitors */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            {status === 'error' && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-rose-950/60 border border-rose-700/70 text-rose-200 text-xs space-y-3"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-100">Unable to deliver automatically</p>
                    <p className="text-rose-300 mt-0.5">{errorMessage}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void submitForm()}
                    className="px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw size={12} /> Retry
                  </button>
                  <a
                    href={mailtoHref}
                    onClick={() => trackEvent('contact_fallback_mailto')}
                    className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 font-bold inline-flex items-center gap-1.5 hover:bg-slate-200"
                  >
                    <Mail size={12} /> Open Email App
                  </a>
                  <a
                    href={`https://wa.me/${PORTFOLIO_DATA.personal.whatsappNumber}?text=${encodeURIComponent(
                      `Hi Hiram (${form.projectType}): ${form.message}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-bold inline-flex items-center gap-1.5 hover:bg-emerald-400"
                  >
                    <MessageSquare size={12} /> Send on WhatsApp
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  disabled={status === 'submitting'}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d1424] text-slate-900 dark:text-white text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  disabled={status === 'submitting'}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="jane@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d1424] text-slate-900 dark:text-white text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project Category
              </label>
              <select
                id="contact-category"
                disabled={status === 'submitting'}
                value={form.projectType}
                onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d1424] text-slate-900 dark:text-white text-sm outline-none focus:border-blue-500 disabled:opacity-60"
              >
                <option value="Web Development">Web Development</option>
                <option value="API Architecture">API Architecture</option>
                <option value="M-Pesa Integrations">M-Pesa / Fintech Integrations</option>
                <option value="DevOps / Monitoring">DevOps / Monitoring</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project Details / Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                disabled={status === 'submitting'}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell me about your goals, timelines, or questions..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0d1424] text-slate-900 dark:text-white text-sm outline-none focus:border-blue-500 disabled:opacity-60"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
              >
                {status === 'submitting' ? (
                  <>
                    SENDING... <Loader2 size={16} className="animate-spin" />
                  </>
                ) : (
                  <>
                    SEND MESSAGE <Send size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
