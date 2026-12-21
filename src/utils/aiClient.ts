/**
 * Resolves a backend `/api/...` path, optionally prefixing `VITE_API_BASE_URL`
 * when the frontend is served from a static host (such as GitHub Pages) while
 * pointing API calls to a deployed Node/Express backend.
 */
export function resolveApiEndpoint(endpoint: string): string {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const rawBase =
    typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL
      ? String((import.meta as any).env.VITE_API_BASE_URL).trim()
      : '';
  if (!rawBase) return cleanEndpoint;
  return `${rawBase.replace(/\/+$/, '')}${cleanEndpoint}`;
}

/**
 * Calls a backend AI API endpoint first (works on local dev & full-stack server).
 * If the backend is unreachable (e.g. static deployment on GitHub Pages) or fails,
 * returns the structured fallback response so the UI never fails or crashes.
 */
export async function generateWithAIFallback(options: {
  endpoint: string;
  body?: Record<string, any>;
  payload?: Record<string, any>;
  clientPrompt?: string;
  systemInstruction?: string;
  fallbackText: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<string> {
  const { endpoint, body, payload, fallbackText } = options;
  const requestBody = body || payload || {};

  try {
    const response = await fetch(resolveApiEndpoint(endpoint), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    if (response.ok) {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data && typeof data.text === 'string' && data.text.trim().length > 0) {
          return data.text;
        }
      }
    }
  } catch {
    // Server route not available (e.g. static deployment) -> use structured fallback
  }

  return fallbackText;
}

export const generateAITextWithFallback = generateWithAIFallback;
