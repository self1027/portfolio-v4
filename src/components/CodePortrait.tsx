import { useEffect, useRef, type PointerEvent } from 'react';
import { fitCanvas, useFrame } from '../lib/useFrame';
import { prefersReducedMotion } from '../lib/viewTransition';

const PHOTO = '/media/murilo-cutout.webp';
/** From Livro's Sequelize model; the full excerpt is on its case page. */
const CODE = `const Denunciation = connection.define('denunciations', { year: { type: Sequelize.INTEGER, allowNull: false }, number: { type: Sequelize.INTEGER, allowNull: false }, status: { type: Sequelize.STRING }, title: { type: Sequelize.STRING, allowNull: false } }, { indexes: [{ unique: true, fields: ['year', 'number'] }] }); `.replace(/\s+/g, '·');

/** The portrait written in code, with the photo on top. The pointer moves a lens that opens the photo. */
export function CodePortrait({ alt, view }: { alt?: string; view?: 'photo' | 'code' }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement | null>(null);
  const tone = useRef<HTMLCanvasElement | null>(null);
  const drawn = useRef(''), movingUntil = useRef(0);

  const draw = () => {
    const photo = image.current;
    if (!photo || !canvas.current?.clientWidth) return;
    const { context, width, height } = fitCanvas(canvas.current);
    const { width: w, height: h } = canvas.current;
    const moving = performance.now() < movingUntil.current && !prefersReducedMotion();
    const shift = moving ? Math.floor(performance.now() / 90) : 0, key = [w, h, shift].join();
    if (drawn.current === key) return;
    drawn.current = key;
    if (tone.current?.width !== w || tone.current.height !== h) {
      // The photo as ink density at full resolution, so the outline and the face stay as sharp as the picture.
      tone.current = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const paint = tone.current.getContext('2d', { willReadFrequently: true })!;
      paint.imageSmoothingQuality = 'high';
      paint.drawImage(photo, 0, 0, w, h);
      const data = paint.getImageData(0, 0, w, h), { data: pixels } = data;
      for (let i = 0; i < pixels.length; i += 4) {
        // Rec. 709 luminance, the same weights ASCII Cam uses.
        const light = (pixels[i] * .2126 + pixels[i + 1] * .7152 + pixels[i + 2] * .0722) / 255;
        const inside = Math.max(0, pixels[i + 3] / 127.5 - 1);
        pixels[i + 3] = 255 * inside * Math.min(1, Math.max(.04, 1.06 - (light - .1) * 1.75));
      }
      paint.putImageData(data, 0, 0);
    }
    const size = Math.max(8, width / 66), line = size * 1.08;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#0f1c22';
    context.globalAlpha = .5;
    context.fillRect(0, 0, width, height);
    context.globalAlpha = 1;
    context.font = `700 ${size}px 'JetBrains Mono', monospace`;
    context.textBaseline = 'top';
    const cols = Math.ceil(width / context.measureText('0').width);
    for (let row = 0; row * line < height; row++) {
      const from = (row * cols + shift) % CODE.length;
      context.fillText((CODE + CODE).slice(from, from + cols), 0, row * line);
    }
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(tone.current, 0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
  };
  useFrame(canvas, draw);

  useEffect(() => {
    const photo = new Image();
    photo.src = PHOTO;
    Promise.all([photo.decode(), document.fonts.load("700 10px 'JetBrains Mono'")]).then(() => { image.current = photo; draw(); }, () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { movingUntil.current = performance.now() + 4000; }, [view]);

  const move = (event: PointerEvent) => {
    movingUntil.current = performance.now() + 1500;
    const area = box.current!.getBoundingClientRect();
    box.current!.style.setProperty('--x', (event.clientX - area.left) / area.width * 100 + '%');
    box.current!.style.setProperty('--y', (event.clientY - area.top) / area.height * 100 + '%');
    box.current!.classList.add('is-looking');
  };
  const rest = () => {
    box.current!.classList.remove('is-looking');
    box.current!.style.removeProperty('--x');
    box.current!.style.removeProperty('--y');
  };
  return (
    <div ref={box} className={'portrait' + (view ? ' shows-' + view : '')} onPointerMove={move} onPointerDown={move} onPointerLeave={rest} onPointerCancel={rest}>
      <canvas ref={canvas} aria-hidden="true" />
      {view && <><img src={PHOTO} width={1592} height={1488} alt={alt} fetchPriority="high" draggable={false} /><span className="lens" aria-hidden="true"><i /></span></>}
    </div>
  );
}
