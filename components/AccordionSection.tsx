'use client';

import { useState, ReactNode } from 'react';

interface AccordionSectionProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  badge?: string | number;
  children: ReactNode;
}

export default function AccordionSection({
  title,
  subtitle,
  defaultOpen = false,
  badge,
  children,
}: AccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-3 overflow-hidden rounded-md border border-line bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span>
          <span className="font-display block text-sm font-bold text-ink">
            {title}
          </span>
          {subtitle && (
            <span className="mt-0.5 block text-xs text-ink/60">
              {subtitle}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2">
          {badge !== undefined && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
              {badge}
            </span>
          )}
          <svg
            className={`h-4 w-4 shrink-0 text-ink/50 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-line px-4 py-4">{children}</div>
      )}
    </div>
  );
}
