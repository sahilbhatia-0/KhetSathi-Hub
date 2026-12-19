import { type FormEvent, useState } from 'react';
import { CheckCircle2, CircleAlert, Mail, Send, Sprout } from 'lucide-react';
import { Link } from 'wouter';
import { PageHeading } from '@/components/Shared';
import { getPrivacySections, getTermsSections } from '@/data/policyContent';
import { apiFetch, text, type Language } from '@/lib/i18n';

export function AboutPage({ language }: { language: Language }) {
  return (
    <div className="page-wrap space-y-8">
      <PageHeading
        eyebrow={text(language, 'About KhetSathi', 'खेतसाथी के बारे में')}
        title={text(language, 'Making Everyday Farming Information Simple', 'खेती की जानकारी हर किसान के लिए आसान बनाना')}
        description={text(
          language,
          'KhetSathi is built to bring practical agricultural information and simple digital tools together for Indian farmers in plain English and Hindi.',
          'खेतसाथी का उद्देश्य भारतीय किसानों तक सरल हिंदी और अंग्रेज़ी में उपयोगी खेती जानकारी और आसान डिजिटल सहायता पहुँचाना है।',
        )}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <article className="soft-card rounded-2xl p-6 space-y-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef4e3] text-[#245c39]">
            <Sprout size={22} />
          </span>
          <h2 className="text-xl font-extrabold text-[#21432c]">
            {text(language, 'Why KhetSathi Was Created', 'खेतसाथी क्यों बनाया गया')}
          </h2>
          <p className="text-sm leading-7 text-[#505f51]">
            {text(
              language,
              'Farmers often have to visit multiple websites or complex apps just to check local weather, read basic crop care steps, find government scheme rules, or search mandi prices. KhetSathi puts these everyday essentials in one calm, easy-to-read place.',
              'किसानों को अक्सर मौसम, फसल जानकारी, सरकारी योजनाओं और मंडी भाव के लिए अलग-अलग कठिन वेबसाइट देखनी पड़ती हैं। खेतसाथी इन सभी ज़रूरी सेवाओं को एक सरल और साफ़ मंच पर लाता है।',
            )}
          </p>
        </article>

        <article className="soft-card rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-extrabold text-[#21432c]">
            {text(language, 'Our Mission & Vision', 'हमारा लक्ष्य और दृष्टिकोण')}
          </h2>
          <p className="text-sm leading-7 text-[#505f51]">
            {text(
              language,
              'Our mission is to remove technical clutter so any farmer—even on a basic smartphone—can find clear crop guidance, weather updates, crop problem checklists, and verified scheme links in just a few taps.',
              'हमारा लक्ष्य यह है कि कोई भी किसान—भले ही वह पहली बार मोबाइल वेबसाइट चला रहा हो—आसानी से अपनी भाषा में फसल, मौसम, मंडी और सरकारी योजनाओं की जानकारी पा सके।',
            )}
          </p>
        </article>
      </div>

      <section className="soft-card rounded-2xl p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-[#21432c]">
          {text(language, 'How KhetSathi Helps Farmers', 'खेतसाथी किसानों की मदद कैसे करता है')}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm leading-6 text-[#4d5d4d]">
          <div>
            <p className="font-bold text-[#21432c]">{text(language, 'Bilingual Crop Guides', 'द्विभाषी फसल गाइड')}</p>
            <p className="mt-1">{text(language, 'Season, soil, sowing, water, fertilizer, and harvest basics for major Indian and hill crops.', 'प्रमुख फसलों की बुवाई, मिट्टी, खाद, सिंचाई और कटाई की सरल जानकारी।')}</p>
          </div>
          <div>
            <p className="font-bold text-[#21432c]">{text(language, 'Crop Problem Help', 'फसल समस्या मदद')}</p>
            <p className="mt-1">{text(language, 'Describe leaf, stem, or pest signs to review safe first-step checklists before visiting your local KVK.', 'पत्ती, तने या कीट के लक्षण लिखकर सुरक्षित शुरुआती कदम और जाँच सुझाव जानें।')}</p>
          </div>
          <div>
            <p className="font-bold text-[#21432c]">{text(language, 'Weather, Mandis & Schemes', 'मौसम, मंडी और योजनाएँ')}</p>
            <p className="mt-1">{text(language, '7-day Open-Meteo forecasts, official AGMARKNET mandi lookups, and verified scheme guides.', '7 दिन का मौसम, सरकारी मंडी भाव खोज और सत्यापित योजना लिंक।')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PrivacyPolicyPage({ language }: { language: Language }) {
  const sections = getPrivacySections(language);

  return (
    <div className="page-wrap max-w-4xl space-y-6">
      <PageHeading
        eyebrow={text(language, 'Legal & Transparency', 'कानूनी व पारदर्शिता')}
        title={text(language, 'Privacy Policy', 'गोपनीयता नीति')}
        description={text(
          language,
          'How KhetSathi handles your account details, location searches, and farm records.',
          'खेतसाथी आपकी खाता जानकारी, स्थान खोज और खेत रिकॉर्ड को कैसे संभालता है।',
        )}
      />

      <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-6">
        {sections.map((sec) => (
          <section key={sec.title}>
            <h2 className="text-lg font-extrabold text-[#21432c]">{sec.title}</h2>
            <p className="mt-2 text-sm leading-7 text-[#4f5f50]">{sec.body}</p>
          </section>
        ))}

        <div className="pt-4 border-t border-[#ebe6d7]">
          <Link href="/contact" className="quiet-link text-sm font-bold">
            {text(language, 'Have a privacy question? Contact Us →', 'गोपनीयता से जुड़ा प्रश्न है? संपर्क करें →')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TermsPage({ language }: { language: Language }) {
  const clauses = getTermsSections(language);

  return (
    <div className="page-wrap max-w-4xl space-y-6">
      <PageHeading
        eyebrow={text(language, 'Usage Guidelines', 'उपयोग के नियम')}
        title={text(language, 'Terms & Conditions', 'नियम और शर्तें')}
        description={text(
          language,
          'Clear terms explaining how KhetSathi works and important agricultural information disclaimers.',
          'खेतसाथी के उपयोग के सरल नियम और महत्वपूर्ण कृषि जानकारी अस्वीकरण।',
        )}
      />

      <div className="soft-card rounded-2xl p-6 sm:p-8 space-y-6">
        {clauses.map((clause) => (
          <section key={clause.title}>
            <h2 className="text-lg font-extrabold text-[#21432c]">{clause.title}</h2>
            <p className="mt-2 text-sm leading-7 text-[#4f5f50]">{clause.body}</p>
          </section>
        ))}

        <div className="pt-4 border-t border-[#ebe6d7]">
          <Link href="/contact" className="quiet-link text-sm font-bold">
            {text(language, 'Questions about these terms? Contact Us →', 'इन शर्तों के बारे में पूछना चाहते हैं? संपर्क करें →')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ContactPage({ language }: { language: Language }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSentMessage(null);

    if (name.trim().length < 2) {
      setError(text(language, 'Please enter your name.', 'कृपया अपना नाम लिखें।'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(text(language, 'Please enter a valid email address.', 'कृपया सही ईमेल पता लिखें।'));
      return;
    }
    if (subject.trim().length < 2) {
      setError(text(language, 'Please enter a subject.', 'कृपया विषय लिखें।'));
      return;
    }
    if (message.trim().length < 10) {
      setError(
        text(
          language,
          'Please write a message of at least 10 characters.',
          'कृपया कम से कम 10 अक्षरों का संदेश लिखें।',
        ),
      );
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      setSentMessage(
        text(
          language,
          'Thank you! Your message has been submitted to KhetSathi.',
          'धन्यवाद! आपका संदेश खेतसाथी को प्राप्त हो गया है।',
        ),
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : text(language, 'Could not send your message. Please try again.', 'संदेश नहीं भेजा जा सका। फिर कोशिश करें।'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrap max-w-3xl">
      <PageHeading
        eyebrow={text(language, 'Support & Feedback', 'सहायता व सुझाव')}
        title={text(language, 'Contact Us', 'संपर्क करें')}
        description={text(
          language,
          'Have a question, suggestion, or data inquiry? Fill out this simple form to reach us.',
          'कोई सवाल, सुझाव या डेटा संबंधी अनुरोध हो तो नीचे दिया सरल फ़ॉर्म भरें।',
        )}
      />

      <form onSubmit={handleSubmit} className="soft-card rounded-2xl p-6 sm:p-8 space-y-5" noValidate>
        <div className="flex items-center gap-3 border-b border-[#ebe6d7] pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4e3] text-[#245c39]">
            <Mail size={20} />
          </span>
          <p className="text-sm font-bold text-[#21432c]">
            {text(language, 'Send a Message to KhetSathi', 'खेतसाथी को संदेश भेजें')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
              {text(language, 'Your Name *', 'आपका नाम *')}
            </label>
            <input
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              placeholder={text(language, 'Enter your full name', 'अपना पूरा नाम लिखें')}
              required
              data-testid="input-contact-name"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
              {text(language, 'Email Address *', 'ईमेल पता *')}
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="name@example.com"
              required
              data-testid="input-contact-email"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
            {text(language, 'Subject *', 'विषय *')}
          </label>
          <input
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="field"
            placeholder={text(language, 'e.g. Question about crop guide or feedback', 'जैसे फसल गाइड या सुझाव के बारे में')}
            required
            data-testid="input-contact-subject"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-sm font-bold text-[#2b4c32]">
            {text(language, 'Message *', 'संदेश *')}
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="field resize-y"
            placeholder={text(language, 'Write your message clearly…', 'अपना संदेश साफ़ शब्दों में लिखें…')}
            required
            data-testid="input-contact-message"
          />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-[#e7c4ba] bg-[#fbf0ec] p-3.5 text-sm text-[#8d412f]">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {sentMessage && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-[#c7dcc0] bg-[#edf5e8] p-3.5 text-sm font-semibold text-[#245c39]" data-testid="contact-success">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{sentMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="primary-btn inline-flex items-center justify-center gap-2 min-w-[180px]"
          data-testid="button-contact-submit"
        >
          <Send size={17} />
          {submitting
            ? text(language, 'Sending…', 'भेजा जा रहा है…')
            : text(language, 'Send Message', 'संदेश भेजें')}
        </button>
      </form>
    </div>
  );
}
