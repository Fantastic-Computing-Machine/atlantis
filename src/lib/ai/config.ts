export const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite-preview';
export const GEMINI_API_VERSION =
  process.env.GEMINI_API_VERSION || (GEMINI_MODEL.includes('-preview') ? 'v1beta' : 'v1');

// Server configuration only. Never redirect a stored OpenAI/Gemini key to a
// gateway, even when just one of the new settings is missing.
export function compatibleEndpoint() {
  const base = process.env.AI_COMPATIBLE_BASE_URL?.trim();
  const apiKey = process.env.AI_COMPATIBLE_API_KEY?.trim();
  const model = process.env.AI_COMPATIBLE_MODEL?.trim();
  if (!base && !apiKey && !model) return null;

  const invalid = { valid: false } as const;
  if (!base || !apiKey || !model) return invalid;
  if (!/^https?:\/\//i.test(base) || /[\s\\?#@]/.test(base)) return invalid;
  try {
    const url = new URL(base);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return invalid;
    const prefix = url.pathname.replace(/\/+$/, '') || '/v1';
    if (prefix.endsWith('/chat/completions')) return invalid;
    return {
      valid: true,
      origin: url.origin,
      endpoint: url.origin + prefix + '/chat/completions',
      apiKey,
      model,
    } as const;
  } catch {
    return invalid;
  }
}
