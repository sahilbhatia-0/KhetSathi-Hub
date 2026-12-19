import { Sprout } from 'lucide-react';
import { Link } from 'wouter';
import { text, type Language } from '@/lib/i18n';

export default function NotFound({ language = 'en' }: { language?: Language }) {
  return (
    <div className="page-wrap flex min-h-[60dvh] items-center justify-center">
      <div className="soft-card w-full max-w-md rounded-2xl p-7 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf4e7] text-[#285C3A]">
          <Sprout size={24} />
        </div>
        <h1 className="text-xl font-extrabold text-[#285C3A]">
          {text(language, 'Page Not Found', 'पृष्ठ नहीं मिला')}
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#506353]">
          {text(
            language,
            'This page could not be found. Let us take you back to KhetSathi.',
            'यह पृष्ठ नहीं मिल सका। चलिए आपको खेतसाथी होम पेज पर ले चलते हैं।',
          )}
        </p>
        <Link href="/" className="primary-btn mt-5 inline-flex items-center justify-center">
          {text(language, 'Back to Home', 'होम पर वापस जाएँ')}
        </Link>
      </div>
    </div>
  );
}
