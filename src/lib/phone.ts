/** Normalizes local Indonesian phone formats (08xx / 628xx) and strips separators into E.164. */
export function normalizeIndoPhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s()-]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0")) return `+62${cleaned.slice(1)}`;
  if (cleaned.startsWith("62")) return `+${cleaned}`;
  return cleaned;
}

export function isValidE164Phone(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone);
}
