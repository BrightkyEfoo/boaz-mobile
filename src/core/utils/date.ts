/**
 * Normalise une Date en chaine ISO correspondant a minuit UTC du jour local.
 * Evite les decalages de jour lies au fuseau horaire lors de la persistance.
 */
export function toIsoMidnightUtc(date: Date): string {
  const utcMidnight = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  return utcMidnight.toISOString();
}

/**
 * Parse une date ISO (eventuellement nulle) en Date locale,
 * ou retourne null si la valeur est absente ou invalide.
 */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
