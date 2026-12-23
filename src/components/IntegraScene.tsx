import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Hand } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { listen, play, PLAYER_URL, prepare, readGlosses, sentences, stop, translate } from '../lib/vlibras';

const LOAD_LIMIT = 90000;
/** The player opens with a white screen for about a second after it says it is loaded. The picture stays until it is over. */
const OPENING = 2200;

/** Integra: each sentence is translated by the public VLibras service and signed by its avatar, one at a time. */
export function IntegraScene({ active }: { active: boolean }) {
  const { t } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  const [text, setText] = useState<string>(t('integra.sentence'));
  // The player weighs about 20 MB, so it loads after the page itself. Each try remounts the frame.
  const [attempt, setAttempt] = useState(0);
  const [player, setPlayer] = useState<'off' | 'loading' | 'ready'>('off');
  const [progress, setProgress] = useState(0);
  const [job, setJob] = useState<{ id: number; queue: string[] }>({ id: 0, queue: [] });
  const [gloss, setGloss] = useState(''), [done, setDone] = useState(0);
  const [error, setError] = useState('');

  const wake = () => { if (player === 'off') { setPlayer('loading'); setProgress(0); setAttempt(attempt + 1); } };
  const fail = (message: string) => { setError(message); setJob(now => ({ ...now, queue: [] })); };

  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const begin = () => setPlayer(now => now === 'off' ? 'loading' : now);
    if (document.readyState === 'complete') { begin(); return; }
    addEventListener('load', begin, { once: true });
    return () => removeEventListener('load', begin);
  }, []);
  // The scene stays mounted behind the other projects: leaving it ends the current sentence.
  useEffect(() => { if (!active) { setError(''); setJob(now => ({ ...now, queue: [] })); } }, [active]);

  const pending = job.queue.length;
  useEffect(() => {
    if (player !== 'loading' || !pending) return;
    const timer = setTimeout(() => { setPlayer('off'); fail('integra.noPlayer'); }, LOAD_LIMIT);
    return () => clearTimeout(timer);
  }, [player, attempt, pending]);

  useEffect(() => {
    if (player !== 'loading' || !frame.current) return;
    let request = 0, seen = false;
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
    watch.observe(frame.current);
    const mute = listen(frame.current, (name, data) => {
      if (name === 'update_progress') setProgress(Math.round(Number(data) * 100));
      if (name === 'on_error') { setPlayer('off'); setJob(now => { if (now.queue.length) setError('integra.noPlayer'); return { ...now, queue: [] }; }); }
      if (name === 'on_load_player') {
        prepare(frame.current!);
        // Counts drawn time, not clock time: the opening stands still while the frame is off screen.
        let drawn = 0, last = performance.now();
        const tick = (now: number) => {
          if (seen) drawn += Math.min(100, Math.max(0, now - last));
          last = now;
          if (drawn < OPENING) request = requestAnimationFrame(tick); else setPlayer('ready');
        };
        cancelAnimationFrame(request); request = requestAnimationFrame(tick);
      }
    });
    return () => { watch.disconnect(); cancelAnimationFrame(request); mute(); };
  }, [player, attempt]);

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
        <img src="/media/vlibras-icaro.webp" width={882} height={1272} alt={t('integra.avatar')} />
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
        <textarea id="speech" lang="pt-BR" rows={2} value={text} maxLength={400} onFocus={wake} onChange={event => setText(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form!.requestSubmit(); } }} />
        <div className="talk-send">
          <div className="wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--h': .25 + Math.abs(Math.sin(i * 1.7)) * .75, '--i': i } as CSSProperties} />)}</div>
          <button type="submit" className="button"><Hand size={18} strokeWidth={1.75} aria-hidden="true" />{t('integra.send')}</button>
        </div>
        <p className="note">{t('integra.note')}</p>
      </form>
    </div>
  );
}
