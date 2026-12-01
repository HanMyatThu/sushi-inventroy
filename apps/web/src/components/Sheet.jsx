import { useEffect, useRef } from 'react';

// A panel over the page: slides up from the bottom on phones and sits in the
// middle on wider screens. Escape or a tap on the backdrop closes it.
export default function Sheet({ title, onClose, children }) {
  const panel = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.querySelector('input, select, button')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ref={panel}>
        <h2 id="sheet-title" className="sheet-title">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
