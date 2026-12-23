import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Mic, Pause, Play, RotateCcw } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { botMove, owner, readGame } from '../lib/game.ts';
import { fitCanvas, useFrame } from '../lib/useFrame';
import { prefersReducedMotion } from '../lib/viewTransition';

const YEAR = 2026;
const subjects = {
  'pt-BR': ['Água parada em terreno', 'Higiene em estabelecimento', 'Descarte em via pública', 'Alimento sem refrigeração'],
  'en-US': ['Standing water on a lot', 'Hygiene at a business', 'Dumping on a public road', 'Unrefrigerated food'],
};
const protocol = (number: number) => String(number).padStart(3, '0') + '/' + YEAR;

/** Livro: the register refuses a repeated (year, number) pair. */
export function LivroScene() {
  const { language, t } = useI18n();
  const [latest, setLatest] = useState(48);
  const [result, setResult] = useState<{ saved: boolean; number: number; attempt: number } | null>(null);
  const attempt = (result?.attempt ?? 0) + 1;
  return (
    <div className="ledger">
      <h4>{t('livro.title')}</h4>
      <div className="ledger-page">
        <ol key={latest} className={result?.saved ? 'is-pushed' : ''}>
          {[0, 1, 2, 3, 4, 5].map(back => <li key={back}><b>{protocol(latest - back)}</b><span>{subjects[language][(latest - back) % 4]}</span></li>)}
        </ol>
        {result && <span key={result.attempt} className={'stamp ' + (result.saved ? 'is-ok' : 'is-no')} aria-hidden="true">{t(result.saved ? 'livro.ok' : 'livro.no')}</span>}
      </div>
      <div className="actions">
        <button type="button" className="button" onClick={() => { setLatest(latest + 1); setResult({ saved: true, number: latest + 1, attempt }); }}>{t('livro.register')} {protocol(latest + 1)}</button>
        <button type="button" className="button is-quiet" onClick={() => setResult({ saved: false, number: latest, attempt })}>{t('livro.repeat')} {protocol(latest)}</button>
      </div>
      <p className="note" role="status">{result ? `${protocol(result.number)} ${t(result.saved ? 'livro.saved' : 'livro.rejected')}` : t('livro.hint')}</p>
    </div>
  );
}

/** Integra: accepted text travels in blocks of up to six words, twelve at most, one at a time. */
export function IntegraScene() {
  const { t } = useI18n();
  const [text, setText] = useState<string>(t('integra.sentence'));
  const [blocks, setBlocks] = useState<string[]>([]);
  useEffect(() => {
    if (!blocks.length) return;
    const timer = setTimeout(() => setBlocks(blocks.slice(1)), 1700);
    return () => clearTimeout(timer);
  }, [blocks]);
  const speaking = blocks.length > 0;
  return (
    <div className={speaking ? 'talk is-speaking' : 'talk'}>
      <p className="bubble" role="status"><span key={blocks.length}>{blocks[0] ?? t('integra.idle')}</span></p>
      <img src="/media/vlibras-avatar.webp" width={304} height={623} alt={t('integra.avatar')} key={'avatar' + blocks.length} />
      <ol className="queue" aria-label={t('integra.speaking')}>{blocks.slice(1).map((block, i) => <li key={blocks.length - i}>{block}</li>)}</ol>
      <form onSubmit={event => {
        event.preventDefault();
        const words = text.trim().split(/\s+/).filter(Boolean);
        setBlocks(Array.from({ length: Math.min(12, Math.ceil(words.length / 6)) }, (_, i) => words.slice(i * 6, i * 6 + 6).join(' ')));
      }}>
        <label htmlFor="speech">{t('integra.label')}</label>
        <div><input id="speech" value={text} maxLength={400} autoComplete="off" onChange={event => setText(event.target.value)} />
          <button type="submit" className="button"><Mic size={18} strokeWidth={1.75} aria-hidden="true" />{t('integra.send')}</button></div>
        <div className="wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--h': .25 + Math.abs(Math.sin(i * 1.7)) * .75, '--i': i } as CSSProperties} />)}</div>
        <p className="note">{t('integra.note')}</p>
      </form>
    </div>
  );
}

const CLIP = 6, STRIP = 64, EDGE = 9;
/** A six-second sunset that depends only on `time`, so any frame can be drawn on demand. */
function sunset(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number) {
  const p = time / CLIP;
  context.save(); context.beginPath(); context.rect(x, y, w, h); context.clip();
  const sky = context.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, `hsl(${205 + p * 60} 65% ${62 - p * 40}%)`); sky.addColorStop(1, `hsl(${45 - p * 40} 95% ${76 - p * 22}%)`);
  context.fillStyle = sky; context.fillRect(x, y, w, h);
  context.fillStyle = `hsl(${48 - p * 34} 100% 62%)`;
  context.beginPath(); context.arc(x + w * (.2 + p * .55), y + h * (.24 + p * .5), h * .15, 0, 7); context.fill();
  for (const [color, base, swell, shift] of [['#3a2a63', .66, .07, 1.2], ['#241a45', .78, .06, 2.1], ['#120d26', .9, .04, 3.4]] as const) {
    context.fillStyle = color; context.beginPath(); context.moveTo(x, y + h);
    for (let i = 0; i <= 24; i++) context.lineTo(x + w * i / 24, y + h * (base + Math.sin(i * .42 + p * 3 * shift + shift * 4) * swell));
    context.lineTo(x + w, y + h); context.fill();
  }
  context.restore();
}

/** MeganTrimmer: the preview loops only the part between the marks. */
export function MeganScene() {
  const { language, t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [from, setFrom] = useState(1), [to, setTo] = useState(4.5);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const seconds = (value: number) => value.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' s';
  useFrame(canvas, time => {
    const { context, width, height } = fitCanvas(canvas.current!);
    const top = height - STRIP, span = width - EDGE * 2, at = (value: number) => EDGE + span * value / CLIP;
    const now = from + (paused ? 0 : time % (to - from));
    context.clearRect(0, 0, width, height);
    sunset(context, 0, 0, width, top - 14, now);
    const frames = width < 600 ? 6 : 12, step = span / frames;
    for (let i = 0; i < frames; i++) sunset(context, EDGE + i * step, top, step - 2, STRIP, (i + .5) / frames * CLIP);
    context.fillStyle = '#17110ecc';
    context.fillRect(EDGE, top, at(from) - EDGE, STRIP); context.fillRect(at(to), top, at(CLIP) - at(to), STRIP);
    context.fillStyle = '#fff'; context.fillRect(at(now) - 1, top - 8, 3, STRIP + 8);
  }, paused);
  return (
    <div className="editor">
      <div className="editor-view">
        <canvas ref={canvas} role="img" aria-label={t('megan.alt')} />
        <input type="range" min={0} max={CLIP} step={.1} value={from} aria-label={t('megan.start')} aria-valuetext={seconds(from)} onChange={event => setFrom(Math.min(+event.target.value, to - .5))} />
        <input type="range" min={0} max={CLIP} step={.1} value={to} aria-label={t('megan.end')} aria-valuetext={seconds(to)} onChange={event => setTo(Math.max(+event.target.value, from + .5))} />
      </div>
      <div className="editor-bar">
        <button type="button" className="round" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play' : 'Pause'}>
          {paused ? <Play size={20} strokeWidth={1.75} aria-hidden="true" /> : <Pause size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>
        <dl><div><dt>{t('megan.start')}</dt><dd>{seconds(from)}</dd></div><div><dt>{t('megan.length')}</dt><dd>{seconds(to - from)}</dd></div><div><dt>{t('megan.end')}</dt><dd>{seconds(to)}</dd></div></dl>
        <p className="note">{t('megan.note')}</p>
      </div>
    </div>
  );
}

/** Infinity Tic-Tac-Toe against a small bot. */
export function TttScene() {
  const { t } = useI18n();
  const [moves, setMoves] = useState<number[]>([]);
  const { board, line, turn, leaving } = readGame(moves);
  useEffect(() => {
    if (line || turn !== 'O') return;
    const timer = setTimeout(() => setMoves([...moves, botMove(moves)]), 650);
    return () => clearTimeout(timer);
  }, [moves, line, turn]);
  const winner = line && owner(moves.length - 1);
  return (
    <div className="game">
      <div className="players">
        <p className={turn === 'X' && !line ? 'is-turn' : ''}><b>X</b>{t('ttt.you')}</p>
        <p className={turn === 'O' && !line ? 'is-turn' : ''}><img src="/media/murilo-face.webp" width={44} height={44} alt="" />{t('ttt.bot')}</p>
      </div>
      <div className="board" role="group" aria-label={t('ttt.board')}>{board.map((mark, cell) => (
        <button type="button" key={cell} aria-disabled={!!mark || !!line || turn === 'O'}
          onClick={() => { if (!mark && !line && turn === 'X') setMoves([...moves, cell]); }}
          className={`is-${mark || 'free'}${line?.includes(cell) ? ' is-win' : ''}${cell === leaving ? ' is-leaving' : ''}`}
          aria-label={`${t('ttt.cell')} ${cell + 1}: ${mark || t('ttt.empty')}${cell === leaving ? ', ' + t('ttt.leaving') : ''}`}>
          {mark && <svg key={moves.lastIndexOf(cell)} viewBox="0 0 100 100" aria-hidden="true">{mark === 'X' ? <path pathLength={1} d="M24 24L76 76M76 24L24 76" /> : <circle pathLength={1} cx="50" cy="50" r="28" />}</svg>}
        </button>))}
      </div>
      <div className="game-foot">
        <p role="status">{t(winner ? (winner === 'X' ? 'ttt.youWin' : 'ttt.botWin') : turn === 'X' ? 'ttt.yourTurn' : 'ttt.botTurn')}</p>
        <button type="button" className="button is-small" onClick={() => setMoves([])}><RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />{t('ttt.restart')}</button>
      </div>
      <p className="note">{t('ttt.note')}</p>
    </div>
  );
}
