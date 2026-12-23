import { useCallback, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Lightbox, type Zoom } from './components/Lightbox';
import { Projects } from './components/Projects';
import { Race } from './components/Race';
import { Stack } from './components/Stack';
import { caseStudies } from './data/caseStudies';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { Link, RouterProvider, useRouter } from './lib/RouterContext';
import { ThemeProvider } from './lib/ThemeContext';
import { CaseStudy } from './components/CaseStudy';

function Page() {
  const { path } = useRouter();
  const { language, t } = useI18n();
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null);
  const zoom = useCallback<Zoom>((src, alt) => setImage({ src, alt }), []);
  const close = useCallback(() => setImage(null), []);
  const slug = path.match(/^\/projects\/([^/]+)\/?$/)?.[1] ?? '';
  const data = Object.hasOwn(caseStudies, slug) ? caseStudies[slug] : undefined;
  const home = path === '/';
  useEffect(() => {
    const title = (data ? data.title + ' | ' : home ? '' : t('notFound.title') + ' | ') + 'Murilo Dias' + (home ? ' | Backend Developer · Node.js & TypeScript' : '');
    const description = data ? data.subtitle[language] : t('hero.text');
    document.title = title;
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach(meta => meta.setAttribute('content', description));
    document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]').forEach(meta => meta.setAttribute('content', title));
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', language.replace('-', '_'));
  }, [data, home, language, t]);
  return (
    <>
      <a href="#main-content" className="skip-link">{t('nav.skip')}</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {data ? <CaseStudy key={slug} data={data} zoom={zoom} /> : home ? <><Hero /><Projects zoom={zoom} /><Race /><Stack /><About /><Contact /></>
          : <section className="not-found"><h1>{t('notFound.title')}</h1><p className="lead">{t('notFound.description')}</p><Link to="/#projects" className="button">{t('notFound.action')}</Link></section>}
      </main>
      <footer><p>{t('footer.tagline')}</p><a href="#main-content" className="text-link">{t('footer.backToTop')}<ArrowUp size={18} strokeWidth={1.75} aria-hidden="true" /></a></footer>
      <Lightbox image={image} onClose={close} />
    </>
  );
}

export default function App() {
  return <ThemeProvider><I18nProvider><RouterProvider><Page /></RouterProvider></I18nProvider></ThemeProvider>;
}
