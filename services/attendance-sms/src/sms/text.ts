/**
 * Normalises a phone number to international digits without "+" (the format Celcom documents, e.g. 254712345678).
 * Returns null when the input can't be a valid number.
 *   "+254 712 345 678" -> "254712345678"
 *   "0712345678"       -> "254712345678"   (with countryCode "254")
 *   "712345678"        -> "254712345678"
 *   "00254712345678"   -> "254712345678"
 */
export function normalizePhone(raw: string | null | undefined, countryCode: string): string | null {
  if (!raw) return null;
  let d = raw.trim();
  const hadPlus = d.startsWith('+');
  d = d.replace(/\D/g, '');
  if (!d) return null;
  if (!hadPlus) {
    if (d.startsWith('00')) d = d.slice(2);
    else if (d.startsWith(countryCode)) {
      /* already international */
    } else if (d.startsWith('0')) d = countryCode + d.slice(1);
    else if (d.length <= 10) d = countryCode + d; // national number without trunk prefix
  }
  return d.length >= 9 && d.length <= 15 ? d : null;
}

// GSM 03.38 basic character set + extension table (characters that cost 2 septets).
const GSM_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
const GSM_EXT = '^{}\\[~]|€';
const GSM_SET = new Set([...GSM_BASIC, ...GSM_EXT]);
const REPLACEMENTS: Record<string, string> = {
  '‘': "'", '’': "'", '‚': "'", '“': '"', '”': '"', '„': '"', '–': '-', '—': '-', '…': '...', ' ': ' ', '•': '-',
  // letters with no Unicode decomposition
  'Ł': 'L', 'ł': 'l', 'Đ': 'D', 'đ': 'd', 'Œ': 'OE', 'œ': 'oe', 'Þ': 'Th', 'þ': 'th', 'ı': 'i', 'Ŋ': 'N', 'ŋ': 'n',
};

/** Makes text safe for GSM-7 (Celcom requires GSM-7): smart punctuation -> ASCII, accents stripped, others -> "?". */
export function toGsm7(text: string): string {
  let out = '';
  for (const ch of text) {
    if (GSM_SET.has(ch)) { out += ch; continue; }
    if (REPLACEMENTS[ch]) { out += REPLACEMENTS[ch]; continue; }
    const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
    out += [...base].every(c => GSM_SET.has(c)) && base ? base : '?';
  }
  return out;
}

/** Number of SMS segments for a GSM-7 message (160 single / 153 per part). */
export function gsm7Segments(text: string): number {
  let septets = 0;
  for (const ch of text) septets += GSM_EXT.includes(ch) ? 2 : 1;
  return septets <= 160 ? 1 : Math.ceil(septets / 153);
}

/** Replaces {placeholders}; unknown placeholders become empty strings. */
export function renderTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '').replace(/\s{2,}/g, ' ').trim();
}
