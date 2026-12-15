import { HelpCircle, Phone } from 'lucide-react';
import { FAQS, ACADEMY } from '@/config/academy';

interface Props {
  onAskInChat: (question: string) => void;
}

export default function FaqView({ onAskInChat }: Props) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-900">Frequently asked questions</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sample academy information. Tap any question to ask it in the assistant.
        </p>
      </div>
      <div className="space-y-3">
        {FAQS.map((f) => (
          <details
            key={f.id}
            className="group rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 text-sm font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
              <HelpCircle size={17} className="shrink-0 text-teal-600" />
              <span className="flex-1">{f.question}</span>
              <span className="text-slate-400 transition-transform group-open:rotate-45">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
            </summary>
            <div className="border-t border-slate-100 px-4 py-3.5 pl-11">
              <p className="text-sm leading-relaxed text-slate-600">{f.answer}</p>
              <button
                onClick={() => onAskInChat(f.question)}
                className="mt-3 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
              >
                Ask this in the assistant →
              </button>
            </div>
          </details>
        ))}
      </div>
      <div className="mt-8 rounded-xl border border-teal-100 bg-teal-50 p-5 text-center">
        <p className="text-sm font-medium text-teal-900">Still have a question?</p>
        <p className="mt-1 text-sm text-teal-800">
          Ask the assistant, or call us at {ACADEMY.phone} ({ACADEMY.timings}).
        </p>
        <button
          onClick={() => onAskInChat('')}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
        >
          <Phone size={15} /> Open the assistant
        </button>
      </div>
    </div>
  );
}
