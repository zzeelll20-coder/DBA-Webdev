import React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
} from 'lucide-react';

// ---------- BUTTON ----------

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-emerald-700 text-white border border-emerald-700 hover:bg-emerald-800 hover:border-emerald-800 shadow-xs',
  secondary:
    'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-xs',
  danger:
    'bg-rose-600 text-white border border-rose-600 hover:bg-rose-700 hover:border-rose-700 shadow-xs',
  ghost:
    'bg-transparent text-slate-600 border border-transparent hover:bg-slate-100 hover:text-slate-900',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-9 px-4 text-sm rounded-lg',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ---------- FORM CONTROLS ----------

const CONTROL_BASE =
  'w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-shadow disabled:bg-slate-50 disabled:text-slate-500';

export function InputField({
  label,
  hint,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <input className={CONTROL_BASE} {...props} />
      {hint && <span className="block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function SelectField({
  label,
  children,
  className = '',
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <select className={CONTROL_BASE} {...props}>
        {children}
      </select>
    </label>
  );
}

export function TextareaField({
  label,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className={`block space-y-1.5 ${className}`}>
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <textarea
        className="w-full min-h-24 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition-shadow"
        {...props}
      />
    </label>
  );
}

// ---------- PAGE LAYOUT & CARDS ----------

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  onClick,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'accent' | 'warning' | 'danger';
  onClick?: () => void;
}) {
  const toneClasses = {
    default: 'text-slate-900',
    accent: 'text-emerald-700',
    warning: 'text-amber-600',
    danger: 'text-rose-600',
  }[tone];

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all ${
        onClick ? 'hover:border-indigo-300 hover:shadow-sm cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>
      <div className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${toneClasses}`}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </Tag>
  );
}

// ---------- STATUS BADGE ----------

const STATUS_STYLE: Record<string, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'On time': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Returned: 'bg-slate-100 text-slate-700 border-slate-200',
  OK: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Due soon': 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Waiting: 'bg-amber-50 text-amber-700 border-amber-200',
  Disputed: 'bg-amber-50 text-amber-700 border-amber-200',
  'Ready for pickup': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Waived: 'bg-slate-100 text-slate-600 border-slate-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
  Unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
  Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  'Missing ISBN': 'bg-rose-50 text-rose-700 border-rose-200',
  Duplicate: 'bg-amber-50 text-amber-700 border-amber-200',
  Borrow: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Return: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function StatusBadge({ label }: { label: string }) {
  const cls = STATUS_STYLE[label] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}

// ---------- NOTICES & FEEDBACK ----------

export function NoticeBanner({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: 'border-slate-200 bg-slate-50 text-slate-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    error: 'border-rose-200 bg-rose-50 text-rose-800',
  }[tone];

  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'error' || tone === 'warning' ? AlertCircle : Info;

  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${styles}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <div className="font-medium">{title}</div>}
        <div className={title ? 'mt-0.5 text-xs opacity-90' : 'text-xs sm:text-sm'}>{children}</div>
      </div>
    </div>
  );
}

// ---------- TABLE ----------

export function TableCard({
  children,
  empty,
  isEmpty,
}: {
  children: React.ReactNode;
  empty?: string;
  isEmpty?: boolean;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">{children}</table>
      </div>
      {isEmpty && (
        <div className="px-4 py-8 text-center text-sm text-slate-500">
          {empty || 'No records found.'}
        </div>
      )}
    </Card>
  );
}

export function Th({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      className={`border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs font-medium tracking-wide text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  return (
    <td className={`border-b border-slate-100 px-4 py-3 text-slate-700 align-middle ${className}`}>
      {children}
    </td>
  );
}

// ---------- TABS ----------

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5">
      {tabs.map((t) => {
        const active = t === value;
        return (
          <button
            key={t}
            type="button"
            onClick={() => onChange(t)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
              active
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

// ---------- PAGINATION ----------

export function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
      <span className="text-xs text-slate-500 tabular-nums">
        Page {page} of {totalPages}
      </span>
    </div>
  );
}

// ---------- BOOK COVER PLACEHOLDER ----------

const BOOK_COVERS: Record<string, string> = {
  'Database Systems': '/covers/database-systems.jpg',
  'Noli Me Tangere': '/covers/noli-me-tangere.jpg',
  'Intro to Algorithms': '/covers/intro-to-algorithms.jpg',
  'Principles of Economics': '/covers/principles-of-economics.jpg',
  Calculus: '/covers/calculus.jpg',
  'Clean Code': '/covers/clean-code.jpg',
};

export function BookCoverPlaceholder({
  title,
  category,
  shelf,
  compact = false,
}: {
  title: string;
  category: string;
  shelf?: string;
  compact?: boolean;
}) {
  const coverSrc = BOOK_COVERS[title];

  if (coverSrc) {
    if (compact) {
      return (
        <img
          src={coverSrc}
          alt={title}
          className="h-12 w-9 shrink-0 rounded border border-slate-200 object-cover shadow-2xs"
        />
      );
    }
    return (
      <div className="w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <img src={coverSrc} alt={title} className="aspect-[3/4] w-full object-cover" />
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex h-10 w-8 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-100 text-slate-400">
        <BookOpen className="h-4 w-4" />
      </div>
    );
  }
  return (
    <div className="relative flex aspect-[3/4] w-36 shrink-0 flex-col justify-between rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-rose-50/60 p-3.5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-200/80">
          {category}
        </span>
        {shelf && <span className="text-[10px] font-mono text-slate-400">{shelf}</span>}
      </div>
      <div className="my-auto flex flex-col items-center text-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-emerald-700 border border-emerald-200/80 shadow-2xs">
          <BookOpen className="h-5 w-5" />
        </div>
        <p className="line-clamp-3 text-xs font-semibold leading-snug text-slate-800">{title}</p>
      </div>
      <div className="h-1 w-full rounded-full bg-gradient-to-r from-emerald-600/30 via-rose-500/30 to-emerald-600/30" />
    </div>
  );
}

// ---------- CONFIRM DIALOG ----------

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
