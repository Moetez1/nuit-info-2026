/**
 * Joins class names, skipping falsy values. Our class lists never contain conflicting
 * Tailwind utilities, so a full tailwind-merge engine (~40 KB) is not needed.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
