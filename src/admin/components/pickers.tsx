import { useState } from 'react';
import { Icon, TextInput } from './ui';
import { ACCENTS, ICON_CHOICES } from './choices';

/** Material Symbols picker: curated grid plus free-text for any icon name. */
export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex gap-2">
        <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border border-outline-variant/30 bg-primary/10 text-primary">
          <Icon name={value || 'help'} className="text-2xl" />
        </div>
        <TextInput value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="e.g. movie" />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="shrink-0 rounded-xl border border-outline-variant/30 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-on-surface-variant hover:border-primary/50 hover:text-primary"
        >
          {open ? 'Close' : 'Browse'}
        </button>
      </div>
      {open && (
        <div className="mt-2 grid grid-cols-6 gap-1.5 rounded-xl border border-outline-variant/20 bg-surface p-2 sm:grid-cols-8">
          {ICON_CHOICES.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name);
                setOpen(false);
              }}
              className={`flex aspect-square items-center justify-center rounded-lg transition-colors ${
                value === name ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-primary/10 hover:text-primary'
              }`}
            >
              <Icon name={name} className="text-[20px]" />
            </button>
          ))}
        </div>
      )}
      <a
        href="https://fonts.google.com/icons"
        target="_blank"
        rel="noreferrer"
        className="mt-1.5 inline-block text-[11px] text-on-surface-variant/70 hover:text-primary"
      >
        Any Material Symbols name works →
      </a>
    </div>
  );
}

/** Category colour gradient (classes must be listed in choices.ts for Tailwind to build them). */
export function AccentPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {ACCENTS.map((a) => (
        <button
          key={a.value}
          type="button"
          title={a.label}
          aria-label={a.label}
          aria-pressed={value === a.value}
          onClick={() => onChange(a.value)}
          className={`h-11 rounded-xl bg-gradient-to-br ${a.value} transition-transform hover:scale-105 ${
            value === a.value ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''
          }`}
        />
      ))}
    </div>
  );
}
