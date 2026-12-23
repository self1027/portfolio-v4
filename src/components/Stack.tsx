import { useState } from 'react';
import { projects } from '../data/projects';
import { partners, skillGroups, type Skill } from '../data/skills';
import { useI18n } from '../i18n/I18nContext';
import { StackIcon } from './StackIcon';

export function Stack() {
  const { language, t } = useI18n();
  const [pick, setPick] = useState('');
  const label = ({ name }: Skill) => typeof name === 'string' ? name : name[language];
  const list = (items: string[]) => new Intl.ListFormat(language).format(items);
  const together = pick ? partners(pick) : [];
  return (
    <section id="stack" className="stack">
      <h2>{t('stack.title')}</h2><p className="stack-lead">{t('stack.text')}</p>
      {skillGroups.map(group => {
        const picked = group.skills.find(skill => skill.id === pick);
        return <div className="skill-row" key={group.id}>
          <h3>{group.title[language]}</h3>
          <div>
            <ul>
              {group.skills.map(skill => {
                const state = !pick ? '' : skill.id === pick ? 'is-picked' : together.includes(skill) ? 'is-partner' : 'is-out';
                return <li key={skill.id}><button type="button" className={state} aria-pressed={skill.id === pick} onClick={() => setPick(skill.id === pick ? '' : skill.id)}>
                  <StackIcon logo={skill.id} icon={skill.icon} />{label(skill)}
                </button></li>;
              })}
            </ul>
            <p className="skill-note" aria-live="polite">{picked && <>
              <strong>{label(picked)}</strong> {t('stack.with')} {list(together.map(label))}.
              {picked.projects && <> {t('stack.used')} {list(projects.filter(project => picked.projects!.includes(project.id)).map(project => project.displayName))}.</>}
            </>}</p>
          </div>
        </div>;
      })}
    </section>
  );
}
