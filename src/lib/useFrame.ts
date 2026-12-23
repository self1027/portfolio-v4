import { useEffect, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from './viewTransition';

/** Runs `draw(seconds)` at ~30 fps while the element is on screen; reduced motion or `paused` gets still frames. */
export function useFrame(element: RefObject<HTMLElement | null>, draw: (time: number) => void, paused = false) {
  const latest = useRef(draw);
  useEffect(() => {
    latest.current = draw;
    if (paused || prefersReducedMotion()) draw(10);
  });
  useEffect(() => {
    if (!element.current) return;
    const still = paused || prefersReducedMotion();
    let frame = 0, last = 0, time = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      time += last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      latest.current(time);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame); last = 0;
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
    });
    observer.observe(element.current);
    // Still frames: draw past the intro, and again when the size changes.
    const resize = new ResizeObserver(() => { if (still) latest.current(10); });
    resize.observe(element.current);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect(); };
  }, [element, paused]);
}

/** Matches the canvas bitmap to its CSS size and returns a context in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
  }
  const context = canvas.getContext('2d')!;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { context, width, height };
}
