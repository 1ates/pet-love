import { cloneElement, useEffect, useId, useRef, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";

type FieldControlProps = {
  id?: string;
  "aria-describedby"?: string;
};

type FieldProps = {
  label: string;
  error?: string;
  children: ReactElement<FieldControlProps>;
};

export function Field({ label, error, children }: FieldProps) {
  const fieldId = `field-${useId()}`;
  const errorId = `${fieldId}-error`;
  const describedBy = [children.props["aria-describedby"], error ? errorId : undefined].filter(Boolean).join(" ");

  return (
    <div className="field">
      <label className="field__label" htmlFor={children.props.id ?? fieldId}>
        {label}
      </label>
      {cloneElement(children, {
        id: children.props.id ?? fieldId,
        "aria-describedby": describedBy || undefined,
      })}
      {error ? (
        <span className="field-error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export type DropdownOption = {
  value: string;
  label: string;
};

type DropdownProps = {
  id: string;
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
};

export function Dropdown({ id, label, value, options, onChange }: DropdownProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="dropdown">
        <select
          className="input select"
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

type SearchFieldProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
};

export function SearchField({ id, value, onChange, onSubmit, placeholder }: SearchFieldProps) {
  return (
    <div className="search">
      <input
        className="input"
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button className="search__button" type="button" onClick={onSubmit} aria-label="Search">
        <Icon name="search" size={20} />
      </button>
    </div>
  );
}

type IconName = "heart" | "heart-filled" | "search" | "menu" | "close" | "chevron" | "trash";

function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`${import.meta.env.BASE_URL}icons.svg#icon-${name}`} />
    </svg>
  );
}

export function Heart({ filled = false, size = 20 }: { filled?: boolean; size?: number }) {
  return <Icon name={filled ? "heart-filled" : "heart"} size={size} />;
}

export function BinIcon({ size = 20 }: { size?: number }) {
  return <Icon name="trash" size={size} />;
}

export function CloseIcon({ size = 20 }: { size?: number }) {
  return <Icon name="close" size={size} />;
}

export function MenuIcon({ size = 24 }: { size?: number }) {
  return <Icon name="menu" size={size} />;
}

export function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function StateMessage({ error = false, children }: { error?: boolean; children: ReactNode }) {
  return (
    <div className="state-message" role={error ? "alert" : "status"} aria-live={error ? "assertive" : "polite"}>
      {children}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const start = Math.max(2, Math.min(page - 1, totalPages - 3));
  const items: Array<number | "left-ellipsis" | "right-ellipsis"> =
    totalPages <= 7
      ? Array.from({ length: totalPages }, (_, index) => index + 1)
      : [
          1,
          ...(start > 2 ? (["left-ellipsis"] as const) : []),
          start,
          start + 1,
          start + 2,
          ...(start + 2 < totalPages - 1 ? (["right-ellipsis"] as const) : []),
          totalPages,
        ];

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        ‹
      </button>
      {items.map((item, index) =>
        typeof item === "number" ? (
          <button
            type="button"
            className={item === page ? "is-active" : undefined}
            key={item}
            onClick={() => onChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
          >
            {item}
          </button>
        ) : (
          <span className="ellipsis" key={`${item}-${index}`} aria-hidden="true">
            …
          </span>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}

export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const titleId = `dialog-title-${useId()}`;
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const focusableSelector =
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    document.body.style.overflow = "hidden";
    panel.querySelector<HTMLElement>(focusableSelector)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return createPortal(
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <section
        className={`modal${wide ? " modal--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={panelRef}
      >
        <button type="button" className="modal__close" onClick={() => closeRef.current()} aria-label="Close dialog">
          <CloseIcon />
        </button>
        <h2 className="modal__title" id={titleId}>
          {title}
        </h2>
        {children}
      </section>
    </div>,
    document.body,
  );
}
