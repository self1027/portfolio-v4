import { Building2, ChevronDown, GraduationCap, Headset, Languages, MapPin } from 'lucide-react';
import { experiences } from '../data/experience';
import { useI18n } from '../i18n/I18nContext';

const icons = [Building2, Headset];

export function About() {
  const { language, t } = useI18n();
  return (
    <div className="life">
      <section id="about" className="about">
        <img src="/media/murilo.webp" width={736} height={740} loading="lazy" alt={t('about.photoAlt')} />
        <h2>{t('about.title')}</h2>
        <p>{t('about.p1')}</p><p>{t('about.p2')}</p>
        <ul>
          <li><MapPin size={18} strokeWidth={1.75} aria-hidden="true" />Andradina, SP</li>
          <li><Languages size={18} strokeWidth={1.75} aria-hidden="true" />{t('about.english')}</li>
        </ul>
      </section>
      <section id="experience" className="experience">
        <h2>{t('experience.title')}</h2>
        <ol>
          {experiences.map((job, i) => {
            const Icon = icons[i];
            return <li key={job.id}>
              <span className="stop"><Icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
              <p className="period">{job.period[language]}</p>
              <h3>{job.area[language]}</h3><p className="company">{job.company}</p>
              <p>{job.description[language]}</p>
              <details><summary>{t('experience.details')}<ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" /></summary>
                <ul>{job.responsibilities[language].map(item => <li key={item}>{item}</li>)}</ul></details>
            </li>;
          })}
          <li>
            <span className="stop"><GraduationCap size={22} strokeWidth={1.75} aria-hidden="true" /></span>
            <p className="period">{t('experience.eduPeriod')}</p>
            <h3>{t('experience.education')}</h3><p className="company">{t('experience.school')}</p>
            <p>{t('experience.eduText')}</p>
          </li>
        </ol>
      </section>
    </div>
  );
}
