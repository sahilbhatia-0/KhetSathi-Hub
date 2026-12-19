import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { Link } from 'wouter';
import {
  getPrivacySections,
  getTermsSections,
  PRIVACY_VERSION,
  TERMS_VERSION,
} from '@/data/policyContent';
import { text, type Language } from '@/lib/i18n';

export type PolicyKind = 'terms' | 'privacy';

export function PolicyModal({
  kind,
  language,
  onClose,
}: {
  kind: PolicyKind | null;
  language: Language;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!kind) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [kind, onClose]);

  if (!kind) return null;

  const isTerms = kind === 'terms';
  const sections = isTerms ? getTermsSections(language) : getPrivacySections(language);
  const title = isTerms
    ? text(language, 'Terms & Conditions', 'नियम और शर्तें')
    : text(language, 'Privacy Policy', 'गोपनीयता नीति');
  const subtitle = isTerms
    ? text(
        language,
        `Updated ${TERMS_VERSION} · Clear guidelines for using KhetSathi.`,
        `अपडेट ${TERMS_VERSION} · खेतसाथी के उपयोग के सरल नियम।`,
      )
    : text(
        language,
        `Updated ${PRIVACY_VERSION} · How KhetSathi protects and uses your information.`,
        `अपडेट ${PRIVACY_VERSION} · खेतसाथी आपकी जानकारी कैसे सुरक्षित रखता है।`,
      );
  const fullPageHref = isTerms ? '/terms' : '/privacy-policy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#122618]/55 px-4 py-6 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ks-policy-modal-title"
      onClick={onClose}
      data-testid={`policy-modal-${kind}`}
    >
      <div
        className="ks-auth-panel-enter flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#dde2d4] bg-[#F8F9F4] shadow-[0_24px_64px_rgba(14,34,20,0.34)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e2e6d9] bg-white/80 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="ks-policy-modal-title"
              className="display-title text-xl font-extrabold text-[#1E472A]"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#4f6253]">{subtitle}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d6ddd0] bg-white text-[#234b2e] transition-colors hover:bg-[#edf3e8]"
            aria-label={text(language, 'Close', 'बंद करें')}
            data-testid="button-policy-modal-close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {sections.map((section) => (
            <section key={section.title}>
              <h3 className="text-sm font-bold text-[#1E472A]">{section.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-[#465848]">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e6d9] bg-white/80 px-5 py-3.5 sm:px-6">
          <Link
            href={fullPageHref}
            onClick={onClose}
            className="text-xs font-semibold text-[#235233] underline underline-offset-4 hover:text-[#183b24]"
          >
            {text(language, 'Open full page', 'पूरा पेज खोलें')}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#235233] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4027]"
          >
            {text(language, 'Done Reading', 'पढ़ लिया, वापस जाएँ')}
          </button>
        </div>
      </div>
    </div>
  );
}
