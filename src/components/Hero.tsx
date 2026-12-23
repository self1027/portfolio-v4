import { useState } from 'react';
import { ArrowDown, Code, Download, Image as ImageIcon, Play } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { Link } from '../lib/RouterContext';
import { prefersReducedMotion } from '../lib/viewTransition';
import { CodePortrait } from './CodePortrait';

export const resume = { 'pt-BR': '/media/MuriloDias_CV.pdf', 'en-US': '/media/MuriloDias_Resume.pdf' };

export function Hero() {
  const { language, t } = useI18n();
  const [view, setView] = useState<'photo' | 'code'>('photo');
  return (
    <section className="hero">
      <div className="hero-text">
        <h1><span>{t('hero.hello')}</span> <span>{t('hero.claim')}</span></h1>
        <p className="lead">{t('hero.text')}</p>
        <div className="actions">
          <Link to="#projects" className="button">{t('hero.ctaProjects')}<ArrowDown size={18} strokeWidth={1.75} aria-hidden="true" /></Link>
          <a href={resume[language]} download className="button is-quiet"><Download size={18} strokeWidth={1.75} aria-hidden="true" />{t('hero.ctaResume')}</a>
        </div>
        <p className="open-to-work">{t('hero.open')}</p>
        {prefersReducedMotion() && <button type="button" className="text-link motion-on" onClick={() => {
          localStorage.setItem('murilo_portfolio_motion', 'on');
          window.location.reload();
        }}><Play size={18} strokeWidth={1.75} aria-hidden="true" />{t('hero.motionOn')}</button>}
      </div>
      <div className="hero-portrait">
        <CodePortrait alt={t('hero.photoAlt')} view={view} />
        <div className="portrait-note">
          <button type="button" className="button is-small" onClick={() => setView(view === 'photo' ? 'code' : 'photo')}>
            {view === 'photo' ? <Code size={18} strokeWidth={1.75} aria-hidden="true" /> : <ImageIcon size={18} strokeWidth={1.75} aria-hidden="true" />}
            {t(view === 'photo' ? 'hero.showCode' : 'hero.showPhoto')}
          </button>
          <p>{t('hero.lensHint')}</p>
        </div>
      </div>
    </section>
  );
}
