/* ── Admin UI kit ────────────────────────────────────────────────────
   Small building blocks styled with the site's design tokens.
──────────────────────────────────────────────────────────────────── */
import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Icon({ name, className, filled }: { name: string; className?: string; filled?: boolean }) {
  return (
    <span
      className={cx('material-symbols-outlined leading-none', className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
      aria-hidden
    >
      {name}
    </span>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-[0_10px_30px_rgba(201,75,28,0.25)] hover:brightness-110',
  secondary: 'border border-outline-variant/30 bg-surface-container-low text-on-surface hover:border-primary/50 hover:text-primary',
  ghost: 'text-on-surface-variant hover:text-primary hover:bg-primary/5',
  danger: 'border border-error/30 text-error hover:bg-error/10',
};

export function Button({
  variant = 'primary',
  icon,
  loading,
  size = 'md',
  className,
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: string;
  loading?: boolean;
  size?: 'sm' | 'md';
}) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none',
        size === 'sm' ? 'px-3 py-2 text-[10px]' : 'px-5 py-3 text-[11px]',
        buttonStyles[variant],
        className,
      )}
    >
      {loading ? <Spinner small /> : icon ? <Icon name={icon} className={size === 'sm' ? 'text-[16px]' : 'text-[18px]'} /> : null}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  className,
  danger,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx(
        'inline-flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors disabled:opacity-40',
        danger ? 'hover:bg-error/10 hover:text-error' : 'hover:bg-primary/10 hover:text-primary',
        className,
      )}
    >
      <Icon name={icon} className="text-[19px]" />
    </button>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cx(
        'rounded-2xl border border-outline-variant/20 bg-surface-container-low/80 shadow-[0_14px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)]',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-headline text-lg font-bold uppercase tracking-tight text-on-surface">{children}</h2>
      {hint && <p className="mt-1 text-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">{eyebrow}</p>}
        <h1 className="font-headline text-3xl font-black uppercase tracking-[-0.03em] text-on-surface md:text-4xl">
          {title}
          <span className="text-primary">.</span>
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-on-surface-variant">
        {label}
        {required && <span className="text-primary"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs font-medium text-error">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-on-surface-variant/70">{hint}</span>
      ) : null}
    </label>
  );
}

const inputBase =
  'w-full rounded-xl border bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20';

export function TextInput({ invalid, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...rest} className={cx(inputBase, invalid ? 'border-error' : 'border-outline-variant/30', className)} />;
}

export function TextArea({ invalid, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      rows={4}
      {...rest}
      className={cx(inputBase, 'resize-y leading-relaxed', invalid ? 'border-error' : 'border-outline-variant/30', className)}
    />
  );
}

export function Select({ invalid, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        {...rest}
        className={cx(inputBase, 'appearance-none pr-10', invalid ? 'border-error' : 'border-outline-variant/30', className)}
      >
        {children}
      </select>
      <Icon name="expand_more" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex items-center gap-3 text-left"
    >
      <span
        className={cx(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200',
          checked ? 'border-primary bg-primary' : 'border-outline-variant/40 bg-surface-container-highest',
        )}
      >
        <span
          className={cx(
            'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </span>
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-semibold text-on-surface">{label}</span>}
          {description && <span className="block text-xs text-on-surface-variant">{description}</span>}
        </span>
      )}
    </button>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'primary' | 'success' | 'muted' }) {
  const tones = {
    neutral: 'border-outline-variant/30 text-on-surface-variant',
    primary: 'border-primary/30 bg-primary/10 text-primary',
    success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    muted: 'border-outline-variant/20 bg-surface-container-highest/60 text-on-surface-variant',
  };
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]', tones[tone])}>
      {children}
    </span>
  );
}

export function Spinner({ small }: { small?: boolean }) {
  return (
    <span
      className={cx(
        'inline-block animate-spin rounded-full border-2 border-current border-t-transparent',
        small ? 'h-4 w-4' : 'h-8 w-8 text-primary',
      )}
      role="status"
      aria-label="Loading"
    />
  );
}

export function LoadingBlock() {
  return (
    <div className="flex min-h-[240px] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-outline-variant/30 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon name={icon} className="text-3xl" />
      </div>
      <h3 className="font-headline text-lg font-bold uppercase tracking-tight">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-on-surface-variant">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
      <span className="flex items-center gap-2">
        <Icon name="error" /> {message}
      </span>
      {onRetry && (
        <Button size="sm" variant="danger" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cx(
              'flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-outline-variant/20 bg-background shadow-2xl sm:rounded-3xl',
              wide ? 'sm:max-w-3xl' : 'sm:max-w-lg',
            )}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-outline-variant/15 px-6 py-4">
              <h2 className="font-headline text-lg font-bold uppercase tracking-tight">{title}</h2>
              <IconButton icon="close" label="Close" onClick={onClose} />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex justify-end gap-3 border-t border-outline-variant/15 px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
