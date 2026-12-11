import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNowStrict } from 'date-fns';
import { es } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const URUGUAY_CODE = "598";

/**
 * wa.me only accepts the full international number, but advertisers type
 * local Uruguayan numbers ("094 382 179", "2901 1234"): drop the trunk 0
 * and prefix the country code.
 */
export function whatsappUrl(phone: string) {
  const trimmed = phone.trim();
  let digits = trimmed.replace(/\D/g, "");
  const isInternational = trimmed.startsWith("+") || digits.startsWith("00");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (!isInternational && !digits.startsWith(URUGUAY_CODE)) {
    digits = URUGUAY_CODE + digits.replace(/^0/, "");
  }
  return `https://wa.me/${digits}`;
}

// Pages render on Vercel's servers (en-US, UTC): pin the Uruguayan format.
const LOCALE = "es-UY";
const TIME_ZONE = "America/Montevideo";

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString(LOCALE, { timeZone: TIME_ZONE });
}

export function formatNumber(value: number) {
  return value.toLocaleString(LOCALE);
}

export function formatPrice(precio: number | null, moneda: string | null) {
  if (precio == null) return "Consultar";
  const symbol = moneda === "USD" ? "US$" : "$";
  return `${symbol} ${formatNumber(precio)}`;
}

export function formatLocation(
  ciudad: string | null,
  departamento: string | null
) {
  return [ciudad, departamento].filter(Boolean).join(", ") || "Uruguay";
}

export function formatRelative(date: Date | string) {
  return formatDistanceToNowStrict(new Date(date), {
    addSuffix: true,
    locale: es,
  });
}

/**
 * Serializes schema.org data for a <script type="application/ld+json">.
 * Escaping "<" stops ad text like "</script><script>…" from breaking out.
 */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
