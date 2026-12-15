import { supabase, type Lead } from '@/lib/supabase';
import { getLeads, isRemoteAssistantEnabled, postLead, type RemoteLeadRow } from '@/lib/api';

// ==================================================================
// LEAD STORAGE
// Backend mode (VITE_API_BASE_URL is set): leads are sent to the FastAPI
// backend (POST /lead) and listed from it (GET /leads).
// Prototype mode: leads are saved to Supabase (the demo database) with a
// local mirror in localStorage, so the demo keeps working offline.
// ==================================================================

const LS_KEY = 'ilh_leads_mirror';
const LS_PENDING = 'ilh_leads_pending';

function readMirror(): Lead[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? '[]') as Lead[];
  } catch {
    return [];
  }
}

function writeMirror(leads: Lead[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(leads));
}

function readPending(): Omit<Lead, 'id' | 'created_at' | 'status'>[] {
  try {
    return JSON.parse(localStorage.getItem(LS_PENDING) ?? '[]');
  } catch {
    return [];
  }
}

function writePending(items: Omit<Lead, 'id' | 'created_at' | 'status'>[]) {
  localStorage.setItem(LS_PENDING, JSON.stringify(items));
}

export interface SaveLeadInput {
  name: string;
  phone: string;
  course_interest: string;
  question: string | null;
  batch?: string | null;
}

export interface SaveLeadResult {
  ok: boolean;
  localOnly: boolean;
  /** User-readable reason when ok is false (backend mode). */
  error?: string;
}

const errorMessage = (err: unknown, fallback: string): string =>
  err instanceof Error && err.message ? err.message : fallback;

export async function saveLead(input: SaveLeadInput): Promise<SaveLeadResult> {
  if (isRemoteAssistantEnabled()) {
    try {
      await postLead({
        name: input.name,
        phone: input.phone,
        course: input.course_interest,
        batch: input.batch?.trim() || '',
        message: input.question?.trim() || '',
      });
      return { ok: true, localOnly: false };
    } catch (err) {
      return {
        ok: false,
        localOnly: false,
        error: errorMessage(err, 'Could not save your enquiry. Please try again or call us directly.'),
      };
    }
  }

  // Prototype mode: Supabase demo database. `batch` is not stored there.
  const { batch: _batch, ...supabaseInput } = input;
  void _batch;
  const { error } = await supabase.from('leads').insert(supabaseInput);
  if (!error) {
    try {
      const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(200);
      if (data) writeMirror(data);
    } catch {
      // mirror refresh is best-effort
    }
    // retry anything queued while offline
    const pending = readPending();
    if (pending.length > 0) {
      writePending([]);
      const { error: retryError } = await supabase.from('leads').insert(pending);
      if (retryError) writePending(pending);
    }
    return { ok: true, localOnly: false };
  }

  // Database unreachable — queue locally so the prototype keeps working
  writePending([...readPending(), supabaseInput]);
  const localLead: Lead = {
    ...supabaseInput,
    id: crypto.randomUUID(),
    status: 'new',
    created_at: new Date().toISOString(),
  };
  writeMirror([localLead, ...readMirror()]);
  return { ok: true, localOnly: true };
}

/** "2026-12-11 12:06:51" (Pakistan time, as written by the backend) -> ISO string. */
function toIso(timestamp: string): string {
  const d = new Date(`${timestamp.trim().replace(' ', 'T')}+05:00`);
  return Number.isNaN(d.getTime()) ? timestamp : d.toISOString();
}

function fromRemoteRow(row: RemoteLeadRow, index: number): Lead {
  const timestamp = row.timestamp ?? '';
  return {
    id: `${timestamp}|${row.phone ?? ''}|${index}`,
    name: row.name ?? '',
    phone: row.phone ?? '',
    course_interest: row.course ?? '',
    question: row.message ? row.message : null,
    batch: row.batch ? row.batch : null,
    status: 'new', // the backend does not track status yet
    created_at: timestamp ? toIso(timestamp) : '',
  };
}

export async function fetchLeads(): Promise<{ leads: Lead[]; offline: boolean; error?: string }> {
  if (isRemoteAssistantEnabled()) {
    try {
      const rows = await getLeads();
      // The backend returns oldest first; show the newest lead at the top.
      return { leads: rows.map(fromRemoteRow).reverse(), offline: false };
    } catch (err) {
      return { leads: [], offline: false, error: errorMessage(err, 'Could not load leads from the server.') };
    }
  }
  const { data, error } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
  if (!error && data) {
    writeMirror(data);
    return { leads: data, offline: false };
  }
  return { leads: readMirror(), offline: true };
}

export async function updateLeadStatus(id: string, status: string): Promise<boolean> {
  const { error } = await supabase.from('leads').update({ status }).eq('id', id);
  if (error) {
    const mirror = readMirror().map((l) => (l.id === id ? { ...l, status } : l));
    writeMirror(mirror);
    return false;
  }
  writeMirror(readMirror().map((l) => (l.id === id ? { ...l, status } : l)));
  return true;
}

export async function deleteLead(id: string): Promise<boolean> {
  const { error } = await supabase.from('leads').delete().eq('id', id);
  const mirror = readMirror().filter((l) => l.id !== id);
  writeMirror(mirror);
  return !error;
}
