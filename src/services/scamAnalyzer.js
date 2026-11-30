// Hybrid scam analysis — tries AI APIs first, falls back to local engine
import { normalizePhonetics } from './phoneticNormalizer.js';
import { analyzeLocally, detectLanguage } from './localScamEngine.js';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY || '';

const SYSTEM_PROMPT = `You are SunoGuard, a scam detection assistant for senior citizens in India.
Analyze the following message/call transcript and respond ONLY in this JSON format:
{
  "verdict": "RED" | "AMBER" | "GREEN",
  "reason_hi": "1–2 sentence explanation in Hinglish using simple words, addressed with 'aap' and 'ji'",
  "reason_en": "Same in simple English",
  "category": "one of: threat, authority_impersonation, urgency, otp_request, pin_request, kyc_scam, qr_scam, lottery_scam, parcel_scam, malicious_download, suspicious_link, refund_scam, safe"
}
Rules:
- Bias toward safety: if money, urgency, links, or authority figures are mentioned and you are unsure, default to AMBER.
- Never say GREEN if OTP, PIN, UPI PIN, or suspicious links are mentioned.
- Use simple words like "nakli link", "dhokha wala call", "fraud app". Never use jargon like "phishing" or "malware".`;

/**
 * Try Gemini API
 */
async function tryGemini(text) {
  if (!GEMINI_KEY) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nMessage to analyze:\n"${text}"` }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 300 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!['RED', 'AMBER', 'GREEN'].includes(parsed.verdict)) return null;
    const lang = detectLanguage(text);
    return {
      verdict: parsed.verdict,
      score: parsed.verdict === 'RED' ? 90 : parsed.verdict === 'AMBER' ? 50 : 10,
      reason: lang === 'en' ? parsed.reason_en : parsed.reason_hi,
      category: parsed.category || null,
      lang,
      source: 'gemini',
    };
  } catch {
    return null;
  }
}

/**
 * Try Gemini for screenshot analysis
 */
export async function tryGeminiScreenshot(base64Image, mimeType = 'image/png') {
  if (!GEMINI_KEY) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: `${SYSTEM_PROMPT}\n\nAnalyze this screenshot of a message/SMS/WhatsApp for scam indicators:` },
              { inlineData: { mimeType, data: base64Image } },
            ],
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 300 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!['RED', 'AMBER', 'GREEN'].includes(parsed.verdict)) return null;
    return {
      verdict: parsed.verdict,
      score: parsed.verdict === 'RED' ? 90 : parsed.verdict === 'AMBER' ? 50 : 10,
      reason: parsed.reason_hi || parsed.reason_en,
      category: parsed.category || null,
      lang: 'hi',
      source: 'gemini-vision',
    };
  } catch {
    return null;
  }
}

/**
 * Try Groq API
 */
async function tryGroq(text) {
  if (!GROQ_KEY) return null;
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Analyze this message:\n"${text}"` },
        ],
        temperature: 0.1,
        max_tokens: 300,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content || '';
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!['RED', 'AMBER', 'GREEN'].includes(parsed.verdict)) return null;
    const lang = detectLanguage(text);
    return {
      verdict: parsed.verdict,
      score: parsed.verdict === 'RED' ? 90 : parsed.verdict === 'AMBER' ? 50 : 10,
      reason: lang === 'en' ? parsed.reason_en : parsed.reason_hi,
      category: parsed.category || null,
      lang,
      source: 'groq',
    };
  } catch {
    return null;
  }
}

/**
 * Main analysis function — hybrid with guaranteed local fallback
 * @param {string} rawText - Raw transcript or pasted text
 * @returns {Promise<object>} Analysis result
 */
export async function analyzeScam(rawText) {
  // Step 1: Phonetic normalization
  const text = normalizePhonetics(rawText);

  // Step 2: Always run local engine as safety baseline
  const localResult = analyzeLocally(text);

  // Step 3: Try AI APIs if configured
  const aiResult = await tryGemini(text) || await tryGroq(text);
  if (aiResult) {
    // Safety guard: never let AI downgrade a local RED/AMBER warning to GREEN
    const rank = { GREEN: 0, AMBER: 1, RED: 2 };
    if (rank[localResult.verdict] > rank[aiResult.verdict]) {
      return { ...localResult, normalizedText: text, source: 'local-safety-override' };
    }
    return { ...aiResult, normalizedText: text };
  }

  // Step 4: Local fallback (always works)
  return { ...localResult, normalizedText: text, source: 'local' };
}

export default analyzeScam;
