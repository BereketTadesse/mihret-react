/* Field definitions and validation shared by admin forms. */

export type FieldType = 'text' | 'textarea' | 'url' | 'email' | 'image' | 'logo' | 'portrait' | 'icon' | 'accent';

export interface FieldDef<T> {
  key: Extract<keyof T, string>;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  rows?: number;
  half?: boolean;
}

export type FieldErrors = Record<string, string | undefined>;

export function validateFields<T>(fields: FieldDef<T>[], values: T): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of fields) {
    const v = values[f.key];
    if (f.required && (typeof v !== 'string' || !v.trim())) {
      errors[f.key] = `${f.label} is required`;
    } else if (f.type === 'email' && typeof v === 'string' && v && !/^\S+@\S+\.\S+$/.test(v)) {
      errors[f.key] = 'Enter a valid email address';
    } else if (f.type === 'url' && typeof v === 'string' && v && !/^https?:\/\//i.test(v)) {
      errors[f.key] = 'Links must start with https://';
    }
  }
  return errors;
}
