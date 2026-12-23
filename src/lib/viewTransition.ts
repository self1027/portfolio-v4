import { flushSync } from 'react-dom';

export function withViewTransition(update: () => void, afterRender?: () => void, kind = 'page') {
  const apply = () => { flushSync(update); afterRender?.(); };
  if (!document.startViewTransition) { apply(); return; }
  // A skipped transition (hidden tab, rapid clicks) still applies the update; only `ready` rejects.
  document.documentElement.dataset.transition = kind;
  document.startViewTransition(apply).ready.catch(() => {});
}
