// ==================================================================
// API INTEGRATION LAYER
// Single place where the frontend talks to the FastAPI backend.
//
//  POST {base}/chat   { question, history[] } -> { answer, sources[], show_lead_form }
//  POST {base}/lead   { name, phone, course, batch, message } -> { ok: true }
//  GET  {base}/leads  (header X-Admin-Key) -> [{ timestamp, name, phone, course, batch, message }]
//
// {base} comes from VITE_ASSISTANT_API_URL (see .env.local).
// If it is empty, the app falls back to the local prototype mode.
// ==================================================================

import { getAnswer, type AssistantReply } from '@/lib/assistant';

const USE_REMOTE_ASSISTANT = true;

const API_BASE_URL: string = String(import.meta.env.VITE_ASSISTANT_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '');

// Demo-only key. It is bundled into the frontend, so it is NOT secret.
const ADMIN_API_KEY: string = String(import.meta.env.VITE_ADMIN_API_KEY ?? '').trim();

const CHAT_TIMEOUT_MS = 30000; // the first answer can be slow while the backend warms up

// The backend accepts at most 10 history turns and 500 characters per question.
export const MAX_HISTORY_TURNS = 10;
export const MAX_QUESTION_LENGTH = 500;

export const isRemoteAssistantEnabled = (): boolean =>
  USE_REMOTE_ASSISTANT && API_BASE_URL.length > 0;

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** Same as AssistantReply, plus the backend's "show the enquiry form" flag. */
export type AssistantReplyWithForm = AssistantReply & { showLeadForm?: boolean };

// The backend does not return a "not found" flag, so we recognise its
// "I don't have that information" replies (English or Roman Urdu).
const NOT_FOUND_PATTERNS: RegExp[] = [
  /(do not|don'?t|dont) have (that |any |enough |the )?(relevant )?information/i,
  /no information (about|on)/i,
  /(maloomat|malumat|information|info)\s+(abhi\s+)?(mojood\s+)?nahi/i,
];

/** Calls the FastAPI /chat endpoint. Throws an Error with a readable message. */
async function requestAssistantReply(question: string, history: ChatTurn[]): Promise<AssistantReplyWithForm> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history: history.slice(-MAX_HISTORY_TURNS) }),
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'AbortError';
    throw new Error(
      timedOut
        ? 'The academy server took too long to respond. Please try again.'
        : 'Could not reach the academy server. Please check your connection and try again.',
    );
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    throw new Error(
      res.status === 422
        ? `Please type a shorter question (up to ${MAX_QUESTION_LENGTH} characters).`
        : `The academy server returned an error (${res.status}). Please try again.`,
    );
  }

  const data = (await res.json().catch(() => null)) as { answer?: unknown; show_lead_form?: unknown } | null;
  if (!data || typeof data.answer !== 'string' || data.answer.trim() === '') {
    throw new Error('The assistant returned an empty answer. Please try again.');
  }
  const answer = data.answer;
  return {
    answer,
    source: NOT_FOUND_PATTERNS.some((re) => re.test(answer)) ? 'not-found' : 'knowledge-base',
    showLeadForm: data.show_lead_form === true,
  };
}

/**
 * Returns an assistant reply for a student question.
 * Backend mode: errors are thrown, so the chat can show them
 * (it never silently replaces a failed answer with a fake local one).
 * Prototype mode (no backend URL): answered locally from the sample data.
 */
export async function getAssistantReply(
  question: string,
  history: ChatTurn[] = [],
): Promise<{ reply: AssistantReplyWithForm; remote: boolean }> {
  if (isRemoteAssistantEnabled()) {
    return { reply: await requestAssistantReply(question, history), remote: true };
  }
  await new Promise((r) => setTimeout(r, 600));
  return { reply: getAnswer(question), remote: false };
}

/** Sends one enquiry to the FastAPI backend (POST /lead). Throws an Error with a readable message. */
export async function postLead(lead: {
  name: string;
  phone: string;
  course: string;
  batch?: string;
  message?: string;
}): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batch: '', message: '', ...lead }),
    });
  } catch {
    throw new Error('Could not reach the academy server. Please try again.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    const detail = data?.detail;
    throw new Error(
      typeof detail === 'string'
        ? detail
        : 'Please check your name and phone number (e.g. 0300 1234567) and try again.',
    );
  }
}

export interface RemoteLeadRow {
  timestamp?: string;
  name?: string;
  phone?: string;
  course?: string;
  batch?: string;
  message?: string;
}

/** Loads all leads from the FastAPI backend (GET /leads). */
export async function getLeads(): Promise<RemoteLeadRow[]> {
  if (!ADMIN_API_KEY) {
    throw new Error('Admin key is missing. Add VITE_ADMIN_API_KEY to .env.local and restart npm run dev.');
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/leads`, { headers: { 'X-Admin-Key': ADMIN_API_KEY } });
  } catch {
    throw new Error('Could not reach the academy server. Please try again.');
  }
  if (res.status === 404) throw new Error('Leads are disabled on the server (ADMIN_API_KEY is not set there).');
  if (res.status === 401) throw new Error('The admin key was rejected by the server.');
  if (!res.ok) throw new Error('Could not load leads from the server.');
  return (await res.json()) as RemoteLeadRow[];
}
