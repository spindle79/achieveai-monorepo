/**
 * className utility for merging Tailwind CSS classes
 */

type ClassValue = string | number | boolean | undefined | null;
type ClassArray = ClassValue[];
type ClassDictionary = Record<string, boolean | undefined | null>;

/**
 * Merges class names, filtering out falsy values
 * @param classes - Class names to merge
 * @returns Merged class name string
 *
 * @example
 * ```ts
 * cn('px-2 py-1', 'bg-blue-500'); // 'px-2 py-1 bg-blue-500'
 * cn('px-2', false && 'hidden', 'py-1'); // 'px-2 py-1'
 * cn({ 'bg-blue-500': true, 'text-white': false }); // 'bg-blue-500'
 * ```
 */
export function cn(...classes: (ClassValue | ClassArray | ClassDictionary)[]): string {
  const result: string[] = [];

  for (const cls of classes) {
    if (!cls) continue;

    if (typeof cls === 'string' || typeof cls === 'number') {
      result.push(String(cls));
    } else if (Array.isArray(cls)) {
      const inner = cn(...cls);
      if (inner) result.push(inner);
    } else if (typeof cls === 'object') {
      for (const [key, value] of Object.entries(cls)) {
        if (value) result.push(key);
      }
    }
  }

  return result.join(' ');
}
