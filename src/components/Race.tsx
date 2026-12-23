import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { Link } from '../lib/RouterContext';
import { fitCanvas, useFrame } from '../lib/useFrame';
import { prefersReducedMotion } from '../lib/viewTransition';

const RECORDS = 400;
const clock = (seconds: number) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

/** Reading record by record against looking one up: 300 s and 10 s, both played 30 times faster. */
export function Race() {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef({ target: 351, elapsed: 0, last: 0 });
  const paper = useRef<HTMLElement>(null), system = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle');
  const start = () => {
    run.current = { target: 300 + Math.floor(Math.random() * 99), elapsed: prefersReducedMotion() ? 10 : 0, last: performance.now() };
    setStatus('running');
  };
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); start(); } }, { threshold: .5 });
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, []);
  useFrame(canvas, () => {
    const { context, width, height } = fitCanvas(canvas.current!);
    const state = run.current, now = performance.now();
    if (status === 'running') { state.elapsed += Math.min(now - state.last, 100) / 1000; state.last = now; }
    const seconds = state.elapsed * 30;
    paper.current!.textContent = clock(Math.min(300, seconds));
    system.current!.textContent = clock(Math.min(10, seconds));
    const cols = width < 600 ? 20 : 50, step = width / cols, stepY = height / (RECORDS / cols);
    const read = status === 'idle' ? -1 : Math.min(state.target, seconds / 300 * state.target);
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < RECORDS; i++) {
      const found = i === state.target && seconds >= 10, grow = found ? 5 : 0;
      context.fillStyle = found ? '#f3b43f' : i <= read ? '#cfe0e5' : '#cfe0e52e';
      context.fillRect(i % cols * step + 2 - grow, Math.floor(i / cols) * stepY + 2 - grow, step - 4 + grow * 2, stepY - 4 + grow * 2);
    }
    if (status === 'running' && seconds >= 300) setStatus('done');
  });
  return (
    <section className="race" aria-labelledby="race-title">
      <div className="race-head">
        <h2 id="race-title">{t('race.title')}</h2>
        <p>{t('race.text')}</p>
      </div>
      <canvas ref={canvas} role="img" aria-label={t('race.alt')} />
      <div className="race-foot">
        <dl><div><dt>{t('race.paper')}</dt><dd ref={paper}>0:00</dd></div><div className="is-system"><dt>{t('race.system')}</dt><dd ref={system}>0:00</dd></div></dl>
        <div>
          <p className="note" role="status">{t(status === 'done' ? 'race.done' : 'race.note')}</p>
          <div className="actions">
            <button type="button" className="button is-small" onClick={start} disabled={status === 'running'}><RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />{t('race.again')}</button>
            <Link to="/projects/livro" className="text-link">{t('race.case')}<ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
