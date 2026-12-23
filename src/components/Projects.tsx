import React, { useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Expand, Grid3x3, Hand, Scissors, type LucideIcon } from 'lucide-react';
import { projects } from '../data/projects';
import { stack } from '../data/stack';
import { useI18n } from '../i18n/I18nContext';
import { Link } from '../lib/RouterContext';
import type { Project } from '../types';
import type { Zoom } from './Lightbox';
import { IntegraScene } from './IntegraScene';
import { LivroScene, MeganScene, TttScene } from './scenes';
import { StackIcon } from './StackIcon';

const worlds: Record<string, [LucideIcon, ComponentType]> = {
  livro: [BookOpen, LivroScene], integra: [Hand, IntegraScene], 'megan-trimmer': [Scissors, MeganScene], 'infinity-ttt': [Grid3x3, TttScene],
};

function Info({ project, zoom }: { project: Project; zoom: Zoom }) {
  const { language, t } = useI18n();
  const name = project.displayName;
  return (
    <div className="info">
      <h3>{name}</h3>
      <p className="info-text">{project.shortDescription[language]}</p>
      <ul className="info-stack">{stack.filter(tool => tool.projects.includes(project.id)).slice(0, 6).map(tool => <li key={tool.name}><StackIcon logo={tool.logo} />{tool.name}</li>)}</ul>
      <div className="actions">
        <Link to={project.caseStudyRoute} className="button" aria-label={t('projects.viewCaseStudy') + ': ' + name}>{t('projects.viewCaseStudy')}<ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" /></Link>
        {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="text-link" aria-label={t('projects.viewDemo') + ': ' + name}>{t('projects.viewDemo')}<ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" /></a>}
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="text-link" aria-label={t('projects.viewCode') + ': ' + name}>{t('projects.viewCode')}<ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" /></a>
      </div>
      <button type="button" className="shot" onClick={() => zoom(project.image, project.imageAlt[language])} aria-label={t('projects.screen') + ': ' + name}>
        <img src={project.image} width={project.imageWidth} height={project.imageHeight} alt="" />
        <span><Expand size={18} strokeWidth={1.75} aria-hidden="true" /></span>
      </button>
    </div>
  );
}

export function Projects({ zoom }: { zoom: Zoom }) {
  const { t } = useI18n();
  const [{ now, before, origin }, setPick] = useState({ now: 0, before: 0, origin: '12%' });
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (index: number) => {
    if (index === now) return;
    const tab = tabs.current[index]!, rail = tab.parentElement!;
    setPick({ now: index, before: now, origin: tab.offsetLeft - rail.scrollLeft + tab.offsetWidth / 2 + 'px' });
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const onKey = (event: KeyboardEvent) => {
    const last = projects.length - 1;
    const next = { ArrowRight: now === last ? 0 : now + 1, ArrowLeft: now ? now - 1 : last, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault(); pick(next); tabs.current[next]?.focus();
  };
  const project = projects[now], Scene = worlds[project.id][1];
  return (
    <section id="projects" className="projects">
      <h2>{t('projects.title')}</h2>
      <div className="rail" role="tablist" aria-label={t('projects.pick')} onKeyDown={onKey}>
        {projects.map((item, index) => {
          const Icon = worlds[item.id][0];
          return <button type="button" role="tab" key={item.id} id={'tab-' + item.id} data-world={item.id} ref={node => { tabs.current[index] = node; }}
            aria-selected={index === now} aria-controls="stage" tabIndex={index === now ? 0 : -1} onClick={() => pick(index)}>
            <Icon size={22} strokeWidth={1.75} aria-hidden="true" /><span>{item.displayName}</span>
          </button>;
        })}
      </div>
      <div className="stage-under" data-world={projects[before].id}>
        <div key={project.id} id="stage" role="tabpanel" aria-labelledby={'tab-' + project.id} data-world={project.id}
          className={'stage' + (now === before ? '' : ' is-opening')} style={{ '--from': origin } as React.CSSProperties}>
          <Info project={project} zoom={zoom} />
          <div className="scene"><Scene /></div>
        </div>
      </div>
      <div className="also">
        <h3>{t('projects.more')}</h3>
        {[['ascii-cam', 'ASCII Cam'], ['nobsdownloader', 'NoBSDownloader']].map(([slug, name]) => (
          <Link key={slug} to={'/projects/' + slug}><img src={`/media/${slug}.${slug === 'ascii-cam' ? 'webp' : 'png'}`} width={160} height={90} loading="lazy" alt="" /><span>{name}</span><ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" /></Link>
        ))}
        <a href="https://github.com/self1027" target="_blank" rel="noopener noreferrer"><span>{t('projects.profile')}</span><ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
