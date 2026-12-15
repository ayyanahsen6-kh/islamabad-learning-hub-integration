import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, CheckCheck, Database, Loader2, MessageSquare, Phone,
  RefreshCw, Search, Trash2, Users,
} from 'lucide-react';
import { fetchLeads, updateLeadStatus, deleteLead } from '@/lib/leadStore';
import { isRemoteAssistantEnabled } from '@/lib/api';
import type { Lead } from '@/lib/supabase';
import { COURSE_NAMES } from '@/config/academy';

const STATUSES = ['new', 'contacted', 'enrolled'] as const;
type StatusFilter = 'all' | (typeof STATUSES)[number];

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-teal-50 text-teal-700 ring-teal-200',
  contacted: 'bg-amber-50 text-amber-700 ring-amber-200',
  enrolled: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? (value || '—') : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function AdminView() {
  // Backend mode: leads come from the FastAPI backend, which has no status or
  // delete support yet, so those controls are hidden.
  const remote = isRemoteAssistantEnabled();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');

  const load = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchLeads();
    setLeads(result.leads);
    setOffline(result.offline);
    setError(result.error ?? null);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (courseFilter !== 'all' && l.course_interest !== courseFilter) return false;
      if (q) {
        const haystack = `${l.name} ${l.phone} ${l.course_interest} ${l.batch ?? ''} ${l.question ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [leads, query, statusFilter, courseFilter]);

  const counts = {
    total: leads.length,
    new: leads.filter((l) => l.status === 'new').length,
    contacted: leads.filter((l) => l.status === 'contacted').length,
  };

  const handleStatus = async (lead: Lead, status: string) => {
    setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status } : l)));
    const ok = await updateLeadStatus(lead.id, status);
    if (!ok) setError('Saved locally only — the demo database was unreachable.');
  };

  const handleDelete = async (lead: Lead) => {
    if (!confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) return;
    setLeads((ls) => ls.filter((l) => l.id !== lead.id));
    const ok = await deleteLead(lead.id);
    if (!ok) setError('Removed locally, but the demo database was unreachable.');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Collected leads</h2>
          <p className="mt-1 text-sm text-slate-500">
            {remote
              ? 'Enquiries submitted through the assistant, loaded from the academy backend (demo data).'
              : 'Enquiries submitted through the assistant. Prototype data — no real CRM is connected.'}
          </p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className={`mb-6 grid gap-3 ${remote ? 'max-w-[10rem] grid-cols-1' : 'grid-cols-3 sm:max-w-md'}`}>
        {[
          { label: 'Total leads', value: counts.total, icon: Users },
          ...(remote
            ? []
            : [
                { label: 'New', value: counts.new, icon: MessageSquare },
                { label: 'Contacted', value: counts.contacted, icon: CheckCheck },
              ]),
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <Icon size={16} className="mb-2 text-teal-600" />
            <p className="text-xl font-semibold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone, course or question…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </label>
        {!remote && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        )}
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 sm:max-w-xs"
        >
          <option value="all">All courses</option>
          {COURSE_NAMES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {!remote && offline && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle size={15} className="shrink-0" />
          Showing locally stored sample leads — the demo database is unreachable.
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-400">
          <Loader2 className="animate-spin" size={24} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Database className="mx-auto mb-3 text-slate-300" size={32} />
          <p className="text-sm font-medium text-slate-600">
            {leads.length === 0 ? 'No leads yet' : 'No leads match your search or filters'}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {leads.length === 0
              ? 'Enquiries submitted through the assistant will appear here.'
              : 'Try a different search term or reset the filters.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Course interest</th>
                {remote && <th className="px-4 py-3 font-medium">Batch</th>}
                <th className="px-4 py-3 font-medium">Question</th>
                <th className="px-4 py-3 font-medium">Date</th>
                {!remote && <th className="px-4 py-3 font-medium">Status</th>}
                {!remote && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-slate-800">{lead.name}</td>
                  <td className="px-4 py-3">
                    <a
                      href={`tel:${lead.phone.replace(/[\s-]/g, '')}`}
                      className="inline-flex items-center gap-1.5 text-teal-700 hover:underline"
                    >
                      <Phone size={13} /> {lead.phone}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{lead.course_interest}</td>
                  {remote && <td className="px-4 py-3 text-slate-500">{lead.batch || '—'}</td>}
                  <td className="max-w-[220px] px-4 py-3 text-slate-500">
                    {lead.question ? <span className="line-clamp-2">{lead.question}</span> : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatDate(lead.created_at)}
                  </td>
                  {!remote && (
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatus(lead, e.target.value)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 outline-none transition-colors ${STATUS_STYLES[lead.status] ?? 'bg-slate-100 text-slate-600 ring-slate-200'}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  )}
                  {!remote && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(lead)}
                      title="Delete lead"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
