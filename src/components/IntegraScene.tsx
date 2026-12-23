import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Hand } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { listen, play, PLAYER_URL, prepare, readGlosses, sentences, stop, translate } from '../lib/vlibras';

const LOAD_LIMIT = 90000;

/** Integra: each sentence is translated by the public VLibras service and signed by its avatar, one at a time. */
export function IntegraScene() {
  const { t } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  const [text, setText] = useState<string>(t('integra.sentence'));
  // The player weighs about 20 MB, so it only loads once someone uses the text box. Each try remounts the frame.
  const [attempt, setAttempt] = useState(0);
  const [player, setPlayer] = useState<'off' | 'loading' | 'ready'>('off');
  const [progress, setProgress] = useState(0);
  const [job, setJob] = useState<{ id: number; queue: string[] }>({ id: 0, queue: [] });
  const [gloss, setGloss] = useState(''), [done, setDone] = useState(0);
  const [error, setError] = useState('');

  const wake = () => { if (player === 'off') { setPlayer('loading'); setProgress(0); setAttempt(attempt + 1); } };
  const fail = (message: string) => { setError(message); setJob(now => ({ ...now, queue: [] })); };

  useEffect(() => {
    if (player !== 'loading' || !frame.current) return;
    const giveUp = () => { setPlayer('off'); fail('integra.noPlayer'); };
    const timer = setTimeout(giveUp, LOAD_LIMIT);
    const mute = listen(frame.current, (name, data) => {
      if (name === 'update_progress') setProgress(Math.round(Number(data) * 100));
      if (name === 'on_error') giveUp();
      if (name === 'on_load_player') { prepare(frame.current!); setPlayer('ready'); }
    });
    return () => { clearTimeout(timer); mute(); };
  }, [player, attempt]);

  const pending = job.queue.length;
  useEffect(() => {
    if (player !== 'ready' || !pending) return;
    const abort = new AbortController(), player3d = frame.current!;
    (async () => {
      const result = await translate(job.queue[0], abort.signal);
      setGloss(result);
      await play(player3d, result, setDone, abort.signal);
      setGloss(''); setDone(0);
      setJob(now => ({ ...now, queue: now.queue.slice(1) }));
    })().catch(() => { if (!abort.signal.aborted) { stop(player3d); setGloss(''); fail('integra.noTranslation'); } });
    return () => { abort.abort(); stop(player3d); setGloss(''); setDone(0); };
  }, [player, job.id, pending]);

  const signing = gloss !== '';
  const status = error ? t(error) : player === 'loading' && pending ? `${t('integra.loading')} ${progress}%` : job.queue[0] ?? t('integra.idle');
  return (
    <div className={signing ? 'talk is-speaking' : 'talk'}>
      <div className="bubble">
        <p role="status" key={job.id + '-' + pending}>{status}</p>
        {signing && <p className="gloss" lang="pt-BR" aria-label={t('integra.gloss')}>{readGlosses(gloss).map(({ word, index }) => <Fragment key={index}><span className={index === done ? 'is-now' : index < done ? 'is-done' : ''}>{word}</span> </Fragment>)}</p>}
      </div>
      <div className={player === 'ready' ? 'avatar is-live' : 'avatar'}>
        <img src="/media/vlibras-avatar.webp" width={304} height={623} alt={t('integra.avatar')} />
        {player !== 'off' && <iframe key={attempt} ref={frame} src={PLAYER_URL} title={t('integra.avatar')} tabIndex={-1} sandbox="allow-scripts allow-same-origin" />}
      </div>
      <ol className="queue" aria-label={t('integra.speaking')}>{job.queue.slice(1).map((sentence, i) => <li key={pending - i}>{sentence}</li>)}</ol>
      <form onSubmit={event => {
        event.preventDefault();
        const queue = sentences(text);
        if (!queue.length) return;
        setError(''); wake(); setJob({ id: job.id + 1, queue });
      }}>
        <label htmlFor="speech">{t('integra.label')}</label>
        <div><input id="speech" lang="pt-BR" value={text} maxLength={400} autoComplete="off" onFocus={wake} onChange={event => setText(event.target.value)} />
          <button type="submit" className="button"><Hand size={18} strokeWidth={1.75} aria-hidden="true" />{t('integra.send')}</button></div>
        <div className="wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--h': .25 + Math.abs(Math.sin(i * 1.7)) * .75, '--i': i } as CSSProperties} />)}</div>
        <p className="note">{t('integra.note')}</p>
      </form>
    </div>
  );
}
