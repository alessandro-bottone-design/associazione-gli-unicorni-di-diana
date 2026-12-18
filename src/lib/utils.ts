import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Prefixes root-absolute public paths (e.g. `/media/x.webp`) with the Vite base,
 * so the site works under a subpath such as GitHub Pages. Idempotent.
 */
export function asset(path: string): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`
  if (base !== '/' && path.startsWith(base)) return path
  return base + path.slice(1)
}

/** Inverse of asset(): strips the Vite base so values stored in the DB stay `/media/...`. */
export function unasset(path: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`
  if (base !== '/' && path.startsWith(base)) return `/${path.slice(base.length)}`
  return path
}
