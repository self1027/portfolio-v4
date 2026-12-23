import { useEffect, useState } from 'react';

/** Id of the section crossing the upper third of the viewport. */
export function useActiveSection(ids: string[], page: string) {
  const [active, setActive] = useState('');
  const key = ids.join(',');
  useEffect(() => {
    setActive('');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) setActive(target.id);
        else setActive(current => current === target.id ? '' : current);
      }
    }, { rootMargin: '-30% 0px -69% 0px' });
    for (const id of key.split(',')) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [key, page]);
  return active;
}
