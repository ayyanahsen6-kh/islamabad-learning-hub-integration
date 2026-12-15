import { GraduationCap, Sparkles, Phone, Mail, MapPin, LayoutDashboard, MessageCircle, Info } from 'lucide-react';
import { ACADEMY } from '@/config/academy';

export type View = 'chat' | 'faqs' | 'admin';

interface Props {
  view: View;
  onNavigate: (v: View) => void;
}

export default function Header({ view, onNavigate }: Props) {
  const tabs: { id: View; label: string; icon: typeof MessageCircle }[] = [
    { id: 'chat', label: 'Assistant', icon: MessageCircle },
    { id: 'faqs', label: 'FAQs', icon: Info },
    { id: 'admin', label: 'Leads (Admin)', icon: LayoutDashboard },
  ];

  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <GraduationCap size={22} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{ACADEMY.name}</h1>
            <p className="hidden text-xs text-slate-500 sm:block">{ACADEMY.tagline}</p>
          </div>
        </div>
        <nav className="flex items-center gap-1 sm:gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                view === id
                  ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-200'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={15} />
              <span className="hidden md:inline">{label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1 border-t border-slate-100 px-4 py-2 text-xs text-slate-500 sm:px-6">
        <span className="inline-flex items-center gap-1"><Phone size={12} /> {ACADEMY.phone}</span>
        <span className="hidden items-center gap-1 sm:inline-flex"><Mail size={12} /> {ACADEMY.email}</span>
        <span className="hidden items-center gap-1 lg:inline-flex"><MapPin size={12} /> {ACADEMY.address}</span>
        <span className="ml-auto hidden items-center gap-1 text-slate-400 md:inline-flex">
          <Sparkles size={12} /> Prototype — sample data
        </span>
      </div>
    </header>
  );
}
