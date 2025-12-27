const NON_ALPHANUMERIC_REGEX = /[^a-z0-9]+/g;
const TRIM_HYPHEN_REGEX = /^-+|-+$/g;

export function slugify(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .normalize('NFD') // декомпозиция сложных символов Unicode
    .replace(/[\u0300-\u036f]/g, '')
    .replace(NON_ALPHANUMERIC_REGEX, '-')
    .replace(TRIM_HYPHEN_REGEX, '');

  return normalized.length > 0 ? normalized : 'record';
}

export async function ensureUniqueSlug(
  source: string,
  isTaken: (candidate: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(source);
  let candidate = base;
  let counter = 1;

  while (await isTaken(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
}
