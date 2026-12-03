/** class names joined, falsy parts left out: cx('a-chip', on && 'is-on') */
export function cx(...parts: (string | false | null | undefined | 0)[]): string {
  return parts.filter(Boolean).join(' ');
}
