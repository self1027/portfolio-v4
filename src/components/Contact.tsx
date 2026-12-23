import { useState } from 'react';
import { Check, Copy, Download, Github, Linkedin, Mail } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { CodePortrait } from './CodePortrait';
import { resume } from './Hero';

const email = 'diasmurilo02@gmail.com';
const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

export function Contact() {
  const { language, t } = useI18n();
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const copy = () => navigator.clipboard.writeText(email).then(() => setStatus('copied'), () => setStatus('error'));
  return (
    <section id="contact" className="contact">
      <div className="contact-text">
        <h2>{t('contact.title')}</h2>
        <p className="lead">{t('contact.subtitle')}</p>
        <p className="email" translate="no">{email}</p>
        <div className="actions">
          <a className="button" href={`mailto:${email}?subject=${encodeURIComponent(t('contact.emailSubject'))}`}><Mail {...icon} />{t('contact.emailAction')}</a>
          <button type="button" className="button is-quiet" onClick={copy}>{status === 'copied' ? <Check {...icon} /> : <Copy {...icon} />}{t('contact.copyEmail')}</button>
        </div>
        <p className="copy-status" role="status">{status === 'copied' ? t('contact.copied') : status === 'error' ? t('contact.copyError') : ''}</p>
        <div className="actions">
          <a className="text-link" href="https://www.linkedin.com/in/murilo-dias-dev/" target="_blank" rel="noopener noreferrer"><Linkedin {...icon} />LinkedIn</a>
          <a className="text-link" href="https://github.com/self1027" target="_blank" rel="noopener noreferrer"><Github {...icon} />GitHub</a>
          <a className="text-link" href={resume[language]} download><Download {...icon} />{t('hero.ctaResume')}</a>
        </div>
      </div>
      <CodePortrait />
    </section>
  );
}
