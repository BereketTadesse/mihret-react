import { Field, TextArea, TextInput } from './ui';
import { ImageUploader } from './media';
import { AccentPicker, IconPicker } from './pickers';
import type { FieldDef, FieldErrors } from './fieldDefs';

export type { FieldDef, FieldErrors } from './fieldDefs';

export function FieldRenderer<T>({
  def,
  value,
  onChange,
  error,
}: {
  def: FieldDef<T>;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  const common = { label: def.label, hint: def.hint, error, required: def.required };
  switch (def.type) {
    case 'textarea':
      return (
        <Field {...common}>
          <TextArea value={value} rows={def.rows ?? 4} placeholder={def.placeholder} invalid={!!error} onChange={(e) => onChange(e.target.value)} />
        </Field>
      );
    case 'image':
    case 'logo':
    case 'portrait':
      return (
        <div>
          <Field {...common}>
            <span />
          </Field>
          <div className={def.type === 'portrait' ? 'max-w-[220px]' : def.type === 'logo' ? 'max-w-[280px]' : ''}>
            <ImageUploader
              value={value}
              onChange={onChange}
              invalid={!!error}
              aspect={def.type === 'portrait' ? 'aspect-[4/5]' : def.type === 'logo' ? 'aspect-[16/9]' : 'aspect-video'}
              fit={def.type === 'logo' ? 'contain' : 'cover'}
            />
          </div>
        </div>
      );
    case 'icon':
      return (
        <Field {...common}>
          <IconPicker value={value} onChange={onChange} />
        </Field>
      );
    case 'accent':
      return (
        <div>
          <Field {...common}>
            <span />
          </Field>
          <AccentPicker value={value} onChange={onChange} />
        </div>
      );
    default:
      return (
        <Field {...common}>
          <TextInput
            type={def.type === 'email' ? 'email' : def.type === 'url' ? 'url' : 'text'}
            value={value}
            placeholder={def.placeholder}
            invalid={!!error}
            onChange={(e) => onChange(e.target.value)}
          />
        </Field>
      );
  }
}

/** Lays out a list of field definitions in a responsive two-column grid. */
export function FieldGrid<T>({
  fields,
  values,
  errors,
  onChange,
}: {
  fields: FieldDef<T>[];
  values: T;
  errors: FieldErrors;
  onChange: (key: Extract<keyof T, string>, v: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={f.half ? '' : 'sm:col-span-2'}>
          <FieldRenderer def={f} value={String(values[f.key] ?? '')} error={errors[f.key]} onChange={(v) => onChange(f.key, v)} />
        </div>
      ))}
    </div>
  );
}
