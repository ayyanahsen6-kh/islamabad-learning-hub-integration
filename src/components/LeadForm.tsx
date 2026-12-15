import { useState } from 'react';
import { CheckCircle2, Loader2, Send, UserPlus } from 'lucide-react';
import { saveLead } from '@/lib/leadStore';
import { COURSE_NAMES } from '@/config/academy';
import { isRemoteAssistantEnabled } from '@/lib/api';

interface Props {
  onSubmitted: (name: string) => void;
  onClose: () => void;
  prefilledQuestion?: string;
}

const EMPTY_FORM = { name: '', phone: '', course_interest: COURSE_NAMES[0], batch: '', question: '' };

export default function LeadForm({ onSubmitted, onClose, prefilledQuestion }: Props) {
  const [form, setForm] = useState({ ...EMPTY_FORM, question: prefilledQuestion ?? '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);

  const set = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    setSaving(true);
    const result = await saveLead({
      name: form.name.trim(),
      phone: form.phone.trim(),
      course_interest: form.course_interest,
      batch: form.batch.trim() || null,
      question: form.question.trim() || null,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.error ?? 'Could not save your enquiry. Please try again or call us directly.');
      return;
    }
    setLocalOnly(result.localOnly);
    setDone(true);
    onSubmitted(form.name.trim());
  };

  if (done) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <CheckCircle2 className="mx-auto mb-2 text-emerald-600" size={32} />
        <p className="font-medium text-emerald-900">Enquiry received, {form.name.split(' ')[0]}!</p>
        <p className="mt-1 text-sm text-emerald-800">
          A counsellor will call you on {form.phone} shortly. (Sample confirmation — no real callback is scheduled in this prototype.)
        </p>
        {localOnly && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Saved locally for prototype testing — the demo database was unreachable.
          </p>
        )}
        <button
          onClick={onClose}
          className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
        >
          Back to chat
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <UserPlus size={16} className="text-teal-600" />
        Request a callback
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">Your name *</span>
          <input
            value={form.name}
            onChange={set('name')}
            placeholder="e.g. Ayesha Khan"
            maxLength={100}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-600">Phone number *</span>
          <input
            value={form.phone}
            onChange={set('phone')}
            placeholder="e.g. 0300 1234567"
            inputMode="tel"
            maxLength={30}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-600">Course of interest</span>
        <select
          value={form.course_interest}
          onChange={set('course_interest')}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
        >
          {COURSE_NAMES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-600">Preferred batch / timing (optional)</span>
        <input
          value={form.batch}
          onChange={set('batch')}
          maxLength={50}
          placeholder="e.g. Evening, Weekend"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-600">Your question (optional)</span>
        <textarea
          value={form.question}
          onChange={set('question')}
          rows={2}
          maxLength={1000}
          placeholder="Anything specific you'd like to ask?"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 resize-none"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
          {saving ? 'Submitting…' : 'Submit enquiry'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
        >
          Cancel
        </button>
      </div>
      <p className="text-xs text-slate-500">
        {isRemoteAssistantEnabled()
          ? "Demo enquiry — sent to the academy's backend (sample academy data)."
          : "Sample lead collection — saved to the prototype's demo database."}
      </p>
    </form>
  );
}
