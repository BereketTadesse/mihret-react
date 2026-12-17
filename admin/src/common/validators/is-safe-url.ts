import { ValidationOptions, ValidateBy, buildMessage } from 'class-validator';

interface SafeUrlOptions {
  /** Accept site paths like "/logo/a.png". Default true. */
  allowRelative?: boolean;
  /** Accept "" (field left blank). Default true. */
  allowEmpty?: boolean;
}

/**
 * An http(s) URL or a site path. Blocks javascript:, data: and other schemes
 * that could run code when the value is used as a link or image source.
 */
export function isSafeUrl(value: unknown, { allowRelative = true, allowEmpty = true }: SafeUrlOptions = {}) {
  if (typeof value !== 'string') return false;
  if (value === '') return allowEmpty;
  if (/\s/.test(value.trim()) && !value.startsWith('/')) return false;
  if (allowRelative && value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function IsSafeUrl(options: SafeUrlOptions = {}, validationOptions?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isSafeUrl',
      validator: {
        validate: (value) => isSafeUrl(value, options),
        defaultMessage: buildMessage(
          (each) =>
            `${each}$property must be a link starting with https://` +
            (options.allowRelative === false ? '' : ' or a site path starting with /'),
          validationOptions,
        ),
      },
    },
    validationOptions,
  );
}
