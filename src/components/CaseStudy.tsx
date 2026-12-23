import { ArrowLeft, ArrowRight, ArrowUpRight, Expand } from 'lucide-react';
import { caseStudies } from '../data/caseStudies';
import { projects } from '../data/projects';
import { useI18n } from '../i18n/I18nContext';
import { Link } from '../lib/RouterContext';
import { useActiveSection } from '../lib/useActiveSection';
import type { CaseStudyData } from '../types';
import { CodeBlock } from './CodeBlock';
import type { Zoom } from './Lightbox';
import { TechnicalDiagram } from './TechnicalDiagrams';

const shortName = (slug: string) => projects.find(item => item.slug === slug)?.displayName ?? caseStudies[slug].title.split(' — ')[0];
const icon = { size: 18, strokeWidth: 1.75, 'aria-hidden': true } as const;

export function CaseStudy({ data, zoom }: { data: CaseStudyData; zoom: Zoom }) {
  const { language, t } = useI18n();
  const project = projects.find(item => item.slug === data.slug);
  const slugs = projects.map(item => item.slug);
  const next = slugs[(slugs.indexOf(data.slug) + 1) % slugs.length];
  const alt = project?.imageAlt[language] ?? data.title;
  const parts = [
    ['problem', 'problem'], ['architecture', 'decision'], ...(data.pipelineOrSections ? [['how-it-works', 'howItWorks']] : []),
    ['implementation', 'code'], ['tradeoffs', 'tradeoffs'], ...(data.result ? [['result', 'result']] : []),
  ];
  const active = useActiveSection(parts.map(([id]) => id), data.slug);
  const text = (items: string[]) => items.map(item => <p key={item}>{item}</p>);
  return (
    <article className="case">
      <header className="case-head" data-world={data.slug}>
        <Link to="/#projects" className="text-link"><ArrowLeft {...icon} />{t('caseStudy.backToProjects')}</Link>
        <h1>{shortName(data.slug)}</h1>
        <p className="lead">{data.subtitle[language]}</p>
        <div className="actions">
          {data.demoUrl && <a className="button" href={data.demoUrl} target="_blank" rel="noopener noreferrer">{t('caseStudy.demo')}<ArrowUpRight {...icon} /></a>}
          <a className={data.demoUrl ? 'text-link' : 'button'} href={data.githubUrl} target="_blank" rel="noopener noreferrer">{t('caseStudy.source')}<ArrowUpRight {...icon} /></a>
        </div>
        <button type="button" className="shot" onClick={() => zoom(data.previewImage, alt)} aria-label={t('projects.screen')}>
          <img src={data.previewImage} width={project?.imageWidth ?? 1920} height={project?.imageHeight ?? 1080} alt={alt} /><span><Expand {...icon} /></span>
        </button>
      </header>
      <div className="case-body">
        <nav aria-label={t('caseStudy.navigate')}>{parts.map(([id, key]) => <Link key={id} to={'#' + id} aria-current={active === id ? 'location' : undefined}>{t('caseStudy.' + key)}</Link>)}</nav>
        <div>
          <section id="problem"><h2>{t('caseStudy.problem')}</h2>{text(data.problem[language])}</section>
          <section id="architecture"><h2>{t('caseStudy.decision')}</h2><h3>{data.decision.title[language]}</h3>{text(data.decision.content[language])}
            {data.diagrams.map(item => <TechnicalDiagram key={item.src} id={item.src} caption={item.caption[language]} />)}</section>
          {data.pipelineOrSections && <section id="how-it-works"><h2>{t('caseStudy.howItWorks')}</h2>
            <ol className="steps">{data.pipelineOrSections.items.map(item => <li key={item.subtitle[language]}><h3>{item.subtitle[language].replace(/^\d+\.\s*/, '')}</h3><p>{item.text[language]}</p></li>)}</ol></section>}
          <section id="implementation"><h2>{t('caseStudy.code')}</h2><p>{t('caseStudy.codeNote')}</p>
            {data.codeSnippets.map(item => <CodeBlock key={item.title} code={item.code} language={item.language} title={language === 'pt-BR' ? item.title : item.titleEn || item.language} description={item.description?.[language]} />)}</section>
          <section id="tradeoffs"><h2>{t('caseStudy.tradeoffs')}</h2><ul className="points">{data.tradeOffs[language].map(item => <li key={item}>{item}</li>)}</ul></section>
          {data.result && <section id="result"><h2>{t('caseStudy.result')}</h2>{text(data.result[language])}</section>}
        </div>
      </div>
      <Link to={'/projects/' + next} className="case-next" data-world={next}><span>{t('caseStudy.nextProject')}</span><b>{shortName(next)}</b><ArrowRight size={40} strokeWidth={1.5} aria-hidden="true" /></Link>
    </article>
  );
}
