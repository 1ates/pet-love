import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/* ---------- icons ---------- */
export function Heart({ filled = false, size = 14 }: { filled?: boolean; size?: number }) {
  return (
    <svg className={`icon-heart${filled ? ' is-on' : ''}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.65 12 20 12 20Z" />
    </svg>
  );
}

export function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg className="dropdown__chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7h14m-9 4v6m4-6v6M9 7V4h6v3m-8 0 1 13h8l1-13"
        fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- feedback ---------- */
export function Loader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function StateMessage({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p className={`state${error ? ' state--error' : ''}`}>{children}</p>;
}

/* ---------- search ---------- */
export function SearchField({
  value, onChange, onSubmit, placeholder = 'Search', id,
}: {
  value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder?: string; id?: string;
}) {
  const generated = useId();
  const inputId = id ?? `search-${generated}`;
  return (
    <form className="search" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
      <label className="sr-only" htmlFor={inputId}>{placeholder}</label>
      <input
        id={inputId}
        className="input"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button type="button" className="search__button search__clear" aria-label="Clear search" onClick={() => onChange('')}>
          <CloseIcon size={16} />
        </button>
      ) : null}
      <button type="submit" className="search__button" aria-label="Search">
        <SearchIcon size={18} />
      </button>
    </form>
  );
}

/* ---------- dropdown ----------
   The mobile boards open an inline option list rather than a native picker, so
   this is a button plus a listbox that closes on select, outside click or Escape. */
export function Dropdown({
  label, value, options, onChange, id,
}: {
  label: string; value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const generated = useId();
  const buttonId = id ?? `dd-${generated}`;

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const selected = options.find((option) => option.value === value);

  return (
    <div className="field">
      <label className="field__label" htmlFor={buttonId}>{label}</label>
      <div className="dropdown" ref={wrapRef}>
        <button
          id={buttonId}
          type="button"
          className="dropdown__toggle"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span>{selected ? selected.label : options[0]?.label ?? 'Show all'}</span>
          <ChevronIcon />
        </button>
        {open ? (
          <div className="dropdown__panel" role="listbox" aria-labelledby={buttonId} tabIndex={-1}>
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className="dropdown__option"
                onClick={() => { onChange(option.value); setOpen(false); }}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- pagination ---------- */
export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (!Number.isFinite(totalPages) || totalPages <= 1) return null;

  const pages: Array<number | 'gap'> = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== 'gap') pages.push('gap');
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" onClick={() => onChange(1)} disabled={page === 1} aria-label="First page">«</button>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">‹</button>
      {pages.map((entry, index) => entry === 'gap'
        ? <span className="ellipsis" key={`gap-${index}`} aria-hidden="true">…</span>
        : (
          <button
            type="button"
            key={entry}
            className={entry === page ? 'is-active' : ''}
            aria-current={entry === page ? 'page' : undefined}
            onClick={() => onChange(entry)}
          >
            {entry}
          </button>
        ))}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Next page">›</button>
      <button type="button" onClick={() => onChange(totalPages)} disabled={page === totalPages} aria-label="Last page">»</button>
    </nav>
  );
}

/* ---------- modal ---------- */
export function Modal({
  title, children, onClose, wide = false,
}: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div
        className="modal"
        style={wide ? { maxWidth: 560 } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
          <CloseIcon size={20} />
        </button>
        <h2 className="modal__title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

/* ---------- form field ---------- */
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {error ? <span className="field-error" role="alert">{error}</span> : null}
    </label>
  );
}
