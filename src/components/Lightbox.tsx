import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export type Zoom = (src: string, alt: string) => void;

export function Lightbox({ image, onClose }: { image: { src: string; alt: string } | null; onClose: () => void }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (image) dialog.current?.showModal(); else dialog.current?.close(); }, [image]);
  return (
    <dialog ref={dialog} className="lightbox" aria-label={image?.alt} onClose={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      {image && <><img src={image.src} alt={image.alt} />
        <button type="button" className="round" onClick={onClose} aria-label={t('lightbox.close')}><X size={20} strokeWidth={1.75} aria-hidden="true" /></button></>}
    </dialog>
  );
}
