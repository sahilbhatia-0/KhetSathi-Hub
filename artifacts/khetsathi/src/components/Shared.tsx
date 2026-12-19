import type { ReactNode } from 'react';
import { CircleAlert, Leaf, LoaderCircle } from 'lucide-react';
import { text, type Language } from '@/lib/i18n';

export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 page-enter flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow mb-1.5">{eyebrow}</p>
        <h1 className="display-title text-[26px] font-extrabold text-[#285C3A] sm:text-[32px] text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm leading-6 text-[#506353] sm:text-[15px]">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export function StatePanel({
  kind,
  message,
  retry,
  language = 'en',
}: {
  kind: 'loading' | 'error' | 'empty';
  message: string;
  retry?: () => void;
  language?: Language;
}) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className="soft-card flex min-h-40 flex-col items-center justify-center rounded-xl px-5 py-7 text-center"
    >
      {kind === 'loading' ? (
        <LoaderCircle className="mb-2.5 animate-spin text-[#285C3A]" size={24} />
      ) : kind === 'error' ? (
        <CircleAlert className="mb-2.5 text-[#b25842]" size={24} />
      ) : (
        <Leaf className="mb-2.5 text-[#79A85A]" size={24} />
      )}
      <p className="max-w-md text-sm leading-6 text-[#506353]">{message}</p>
      {kind === 'error' && retry && (
        <button
          type="button"
          onClick={retry}
          className="quiet-link mt-2.5 min-h-11 px-4 text-sm font-semibold"
          data-testid="button-retry"
        >
          {text(language, 'Try again', 'फिर कोशिश करें')}
        </button>
      )}
    </div>
  );
}
