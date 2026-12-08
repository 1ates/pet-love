import { useEffect, useRef, useState, type ReactNode } from 'react';

/* ---------- icons (inline SVG, no sprite dependency for critical UI) ---------- */
export function Heart({ filled = false }: { filled?: boolean }) {
  return (
    <svg className={`icon-heart${filled ? ' is-on' : ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.65 12 20 12 20Z" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function BinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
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

/* ---------- search field ---------- */
export function SearchField({
  value, onChange, onSubmit, placeholder = 'Search', id = 'search',
}: {
  value: string; onChange: (v: string) => void; onSubmit: () => void; placeholder?: string; id?: string;
}) {
  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => { event.preventDefault(); onSubmit(); }}
    >
      <label className="sr-only" htmlFor={id}>{placeholder}</label>
      <input
        id={id}
        className="input"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" className="search__button search__clear" aria-label="Clear search" onClick={() => onChange('')}>
          ×
        </button>
      )}
      <button type="submit" className="search__button" aria-label="Search">
        <SearchIcon />
      </button>
    </form>
  );
}

/* ---------- select ---------- */
export function SelectField({
  label, value, onChange, options, id,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>; id: string;
}) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

/* ---------- pagination ----------
   Server-side pagination: the component only reports the page it wants. */
export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (!Number.isFinite(totalPages) || totalPages <= 1) return null;

  const window = 1; // pages around the current one
  const pages: Array<number | 'gap'> = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= window) pages.push(p);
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

/* ---------- modal ----------
   Closes on the close button, backdrop click and Escape; focus moves inside
   and body scroll is locked while it is open. */
export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
      >
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">×</button>
        <h2 className="modal__title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

/* ---------- form field ---------- */
export function Field({
  label, error, children,
}: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {error ? <span className="field-error" role="alert">{error}</span> : null}
    </label>
  );
}

export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial);
  return { open, show: () => setOpen(true), hide: () => setOpen(false), toggle: () => setOpen((v) => !v) };
}
