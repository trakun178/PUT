import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Склеивает utility-классы, разрешая конфликты Tailwind.
 * Используется всеми компонентами пакета.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
