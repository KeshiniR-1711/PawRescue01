import { useEffect } from 'react';
import { CalendarClock, CheckCircle2, X } from 'lucide-react';

export default function ApplyComingSoonNotice({ isOpen, animalName, ngoName, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-coming-soon-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-sage/30 bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-sage/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-tint text-pine">
              <CalendarClock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <span className="text-xs font-semibold text-amber-dark">Milestone M3 Preview</span>
              <h2 id="apply-coming-soon-title" className="text-lg font-bold text-pine">
                Adoption Application Coming Soon
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close application notice"
            className="rounded-xl p-1.5 text-muted transition-colors hover:bg-sage-tint hover:text-pine"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
          <p>
            The interactive adoption application form for <strong>{animalName}</strong> with{' '}
            <strong>{ngoName}</strong> is scheduled for Milestone M3.
          </p>

          <div className="rounded-xl bg-cream p-3.5 text-xs text-muted">
            <p className="font-semibold text-pine">What Milestone M3 will include:</p>
            <ul className="mt-2 space-y-1.5">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                <span>Adopter household &amp; lifestyle readiness questionnaire</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                <span>Care commitment confirmation &amp; direct NGO submission</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
