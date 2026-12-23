import { useEffect, useRef, useState } from 'react';
import { Briefcase, FolderOpen, Layers, Mail, Menu, Moon, Sun, User, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { Link, useRouter } from '../lib/RouterContext';
import { useTheme } from '../lib/ThemeContext';
import { useActiveSection } from '../lib/useActiveSection';

const links = [['projects', FolderOpen], ['stack', Layers], ['about', User], ['experience', Briefcase], ['contact', Mail]] as const;
const ids = links.map(([id]) => id);

export function Header() {
  const { language, setLanguage, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { path } = useRouter();
  const active = useActiveSection(ids, path);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null), menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); menu.current?.focus(); } };
    const onDown = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  return (
    <header className="site-header" ref={header}>
      <Link to="/" className="brand" aria-label={t('nav.home')} onClick={() => setOpen(false)}><b aria-hidden="true">m.</b><span>Murilo Dias</span></Link>
      <nav id="main-nav" className={open ? 'main-nav is-open' : 'main-nav'} aria-label={t('nav.main')}>
        {links.map(([id, Icon]) => (
          <Link key={id} to={(path === '/' ? '#' : '/#') + id} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />{t('nav.' + id)}
          </Link>
        ))}
      </nav>
      <div className="header-tools">
        <button type="button" className="tool" onClick={() => setLanguage(language === 'pt-BR' ? 'en-US' : 'pt-BR')}
          aria-label={language === 'pt-BR' ? 'Switch to English' : 'Mudar para português'} lang={language === 'pt-BR' ? 'en' : 'pt-BR'}>
          {language === 'pt-BR' ? 'EN' : 'PT'}
        </button>
        <button type="button" className="tool" onClick={event => {
          const box = event.currentTarget.getBoundingClientRect();
          document.documentElement.style.setProperty('--tx', box.left + box.width / 2 + 'px');
          document.documentElement.style.setProperty('--ty', box.top + box.height / 2 + 'px');
          toggleTheme();
        }} aria-label={t(theme === 'dark' ? 'nav.lightMode' : 'nav.darkMode')}>
          {theme === 'dark' ? <Sun size={20} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>
        <button type="button" className="tool menu-button" ref={menu} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="main-nav"
          aria-label={t(open ? 'nav.closeMenu' : 'nav.openMenu')}>
          {open ? <X size={20} strokeWidth={1.75} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
