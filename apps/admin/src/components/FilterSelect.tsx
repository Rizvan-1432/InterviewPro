import { useEffect, useId, useRef, useState } from 'react';

export type FilterOption = { value: string; label: string };

type FilterSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder: string;
  disabled?: boolean;
  /** Пункт «сбросить» вверху списка (для фильтров — «все», в форме — необязательные поля). */
  includeEmptyOption?: boolean;
  'aria-label': string;
};

export function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  includeEmptyOption = true,
  'aria-label': ariaLabel,
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const currentLabel = options.find((o) => o.value === value)?.label ?? placeholder;

  return (
    <div
      className={
        open
          ? 'filter-select filter-select--open'
          : disabled
            ? 'filter-select filter-select--disabled'
            : 'filter-select'
      }
      ref={rootRef}
    >
      <button
        type="button"
        className="filter-select__trigger"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) setOpen((v) => !v);
        }}
      >
        <span className="filter-select__value">{currentLabel}</span>
        <span className="filter-select__chev" aria-hidden>
          ▾
        </span>
      </button>
      {open ? (
        <ul className="filter-select__menu" id={listId} role="listbox" aria-label={ariaLabel}>
          {includeEmptyOption ? (
            <li role="presentation">
              <button
                type="button"
                role="option"
                className="filter-select__option"
                aria-selected={!value}
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
              >
                {placeholder}
              </button>
            </li>
          ) : null}
          {options.map((opt) => (
            <li key={opt.value} role="presentation">
              <button
                type="button"
                role="option"
                className="filter-select__option"
                aria-selected={value === opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}