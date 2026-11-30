// Phonetic normalization for Indian STT mishears (English, Hinglish & Devanagari)
const phoneticMap = [
  // UPI variants (avoid trailing \s* before \b so spaces after words are never eaten)
  [/\b(oo\s*pee\s*eye|you\s*pee\s*eye|u\s*\.?\s*p\s*\.?\s*i|yoo\s*pee\s*aye|you\s*pi|you\s*pea\s*eye|o\s*p\s*i)\b/gi, 'UPI'],
  // KYC variants
  [/\b(kay\s*why\s*see|k\s*\.?\s*y\s*\.?\s*c|kay\s*wye\s*see|ky\s*see|kvc)\b/gi, 'KYC'],
  // OTP variants
  [/\b(oh\s*tee\s*pee|o\s*\.?\s*t\s*\.?\s*p|oh\s*tea\s*pee|autopy|oh\s*tp)\b/gi, 'OTP'],
  // CBI variants
  [/\b(see\s*bee\s*eye|c\s*\.?\s*b\s*\.?\s*i|sea\s*bee\s*eye|cbi)\b/gi, 'CBI'],
  // SBI variants
  [/\b(ess\s*bee\s*eye|s\s*\.?\s*b\s*\.?\s*i)\b/gi, 'SBI'],
  // RBI variants
  [/\b(are\s*bee\s*eye|r\s*\.?\s*b\s*\.?\s*i)\b/gi, 'RBI'],
  // Aadhaar variants
  [/\b(aadhar|adhar|aadha?r|aadhaar|adar)\b/gi, 'Aadhaar'],
  // ATM variants
  [/\b(ay\s*tee\s*em|a\s*\.?\s*t\s*\.?\s*m)\b/gi, 'ATM'],
  // PIN variants & contextual STT mishears ("pen" -> "PIN")
  [/\b(pee\s*eye\s*en|p\s*\.?\s*i\s*\.?\s*n)\b/gi, 'PIN'],
  [/\b(bank|atm|upi|debit|credit|card|secret|security|account|mpin)\s+pen\b/gi, '$1 PIN'],
  [/\bpen\s+(to\s+(?:insert|enter)|number|code|daal\w*|bata\w*|maang\w*|mang\w*)\b/gi, 'PIN $1'],
  [/\b(ask(?:ed|ing|s)?|want(?:ed|ing|s)?|enter|insert|share|give|send|tell)\s+(?:for\s+)?(?:my\s+|your\s+|the\s+|a\s+)?pen\b/gi, '$1 PIN'],
  [/\bgot\s+a\s+pen\s+to\s+(insert|enter)\b/gi, 'got a PIN to $1'],
  // APK variants
  [/\b(ay\s*pee\s*kay|a\s*\.?\s*p\s*\.?\s*k)\b/gi, 'APK'],
  // IFSC variants
  [/\b(eye\s*eff\s*ess\s*see|i\s*\.?\s*f\s*\.?\s*s\s*\.?\s*c)\b/gi, 'IFSC'],
  // CVV variants
  [/\b(see\s*vee\s*vee|c\s*\.?\s*v\s*\.?\s*v)\b/gi, 'CVV'],
  // FIR variants
  [/\b(eff\s*eye\s*are|f\s*\.?\s*i\s*\.?\s*r)\b/gi, 'FIR'],
  // Digital arrest mishears
  [/\b(digital\s*(?:rest|harass|honest|arr?est))\b/gi, 'digital arrest'],
];

export function normalizePhonetics(text) {
  if (!text) return '';
  let normalized = text;
  for (const [pattern, replacement] of phoneticMap) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized;
}

export default normalizePhonetics;
