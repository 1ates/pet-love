import React, { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./UI.module.css";

/* ---------- icons ---------- */
export function Heart({ filled = false, size = 14 }: { filled?: boolean; size?: number }) {
  return (
    <svg
      className={`${styles.iconHeart}${filled ? " " + styles.iconHeartIsOn : ""}`}
      width={size}
      height={size}
      viewBox='0 0 24 24'
      aria-hidden='true'
    >
      <path d='M12 20s-7-4.35-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.65 12 20 12 20Z' />
    </svg>
  );
}

export function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <circle cx='11' cy='11' r='6.5' fill='none' stroke='currentColor' strokeWidth='1.7' />
      <path d='m16 16 4.5 4.5' fill='none' stroke='currentColor' strokeWidth='1.7' strokeLinecap='round' />
    </svg>
  );
}

export function MenuIcon() {
  return (
    <svg width='22' height='22' viewBox='0 0 24 24' aria-hidden='true'>
      <path d='M4 7h16M4 12h16M4 17h16' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
    </svg>
  );
}

export function CloseIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path
        d='m6 6 12 12M18 6 6 18'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg className={styles.dropdownChevron} width='16' height='16' viewBox='0 0 24 24' aria-hidden='true'>
      <path
        d='m6 9 6 6 6-6'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

export function BinIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 24 24' aria-hidden='true'>
      <path
        d='M5 7h14m-9 4v6m4-6v6M9 7V4h6v3m-8 0 1 13h8l1-13'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.7'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

/* ---------- feedback ---------- */
export function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className={styles.loader} role='status' aria-live='polite'>
      <span className={styles.spinner} />
      <span className={styles.srOnly}>{label}</span>
    </div>
  );
}

export function StateMessage({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <p className={`${styles.state} ${error ? styles.stateError : ""}`}>{children}</p>;
}

/* ---------- search ---------- */
export function SearchField({
  value,
  onChange,
  onSubmit,
  placeholder = "Search",
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  id?: string;
}) {
  const generated = useId();
  const inputId = id ?? `search-${generated}`;
  return (
    <form
      className={styles.search}
      role='search'
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className={styles.srOnly} htmlFor={inputId}>
        {placeholder}
      </label>
      <input
        id={inputId}
        className={styles.searchInput}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type='button'
          className={`${styles.searchButton} ${styles.searchClear}`}
          aria-label='Clear search'
          onClick={() => onChange("")}
        >
          <CloseIcon size={16} />
        </button>
      ) : null}
      <button type='submit' className={styles.searchButton} aria-label='Search'>
        <SearchIcon size={18} />
      </button>
    </form>
  );
}

/* ---------- dropdown ---------- */
export function Dropdown({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  id?: string;
  onChange: (v: string) => void;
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
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selected = options.find((option) => option.value === value);

  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel} htmlFor={buttonId}>
        {label}
      </label>
      <div className={styles.dropdown} ref={wrapRef}>
        <button
          id={buttonId}
          type='button'
          className={styles.dropdownToggle}
          aria-haspopup='listbox'
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span>{selected ? selected.label : (options[0]?.label ?? "Show all")}</span>
          <ChevronIcon />
        </button>
        {open ? (
          <div className={styles.dropdownPanel} role='listbox' aria-labelledby={buttonId} tabIndex={-1}>
            {options.map((option) => (
              <button
                key={option.value}
                type='button'
                role='option'
                aria-selected={option.value === value}
                className={styles.dropdownOption}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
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
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (!Number.isFinite(totalPages) || totalPages <= 1) return null;

  const pages: Array<number | "gap"> = [];
  for (let p = 1; p <= totalPages; p += 1) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "gap") pages.push("gap");
  }

  return (
    <nav className={styles.pagination} aria-label='Pagination'>
      <button
        type='button'
        onClick={() => onChange(1)}
        disabled={page === 1}
        aria-label='First page'
        className={styles.paginationButton}
      >
        «
      </button>
      <button
        type='button'
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label='Previous page'
        className={styles.paginationButton}
      >
        ‹
      </button>
      {pages.map((entry, index) =>
        entry === "gap" ? (
          <span className={styles.paginationEllipsis} key={`gap-${index}`} aria-hidden='true'>
            …
          </span>
        ) : (
          <button
            type='button'
            key={entry}
            className={entry === page ? styles.paginationButtonActive : ""}
            aria-current={entry === page ? "page" : undefined}
            onClick={() => onChange(entry)}
          >
            {entry}
          </button>
        ),
      )}
      <button
        type='button'
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label='Next page'
        className={styles.paginationButton}
      >
        ›
      </button>
      <button
        type='button'
        onClick={() => onChange(totalPages)}
        disabled={page === totalPages}
        aria-label='Last page'
        className={styles.paginationButton}
      >
        »
      </button>
    </nav>
  );
}

/* ---------- modal ---------- */
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.modal}
        style={wide ? { maxWidth: 560 } : undefined}
        role='dialog'
        aria-modal='true'
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
      >
        <button type='button' className={styles.modalClose} onClick={onClose} aria-label='Close'>
          <CloseIcon size={20} />
        </button>
        <h2 className={styles.modalTitle}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

/* ---------- form field ---------- */
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
      {error ? (
        <span className={styles.fieldError} role='alert'>
          {error}
        </span>
      ) : null}
    </label>
  );
}
