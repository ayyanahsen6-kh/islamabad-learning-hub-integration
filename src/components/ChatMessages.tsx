import { useEffect, useRef } from 'react';
import { Bot, User, AlertCircle } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  source?: 'knowledge-base' | 'not-found';
}

interface Props {
  messages: ChatMessage[];
  thinking: boolean;
}

export default function ChatMessages({ messages, thinking }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, thinking]);

  return (
    <div className="space-y-4">
      {messages.map((m) => (
        <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
          {m.role === 'assistant' && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
              <Bot size={16} />
            </div>
          )}
          <div
            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              m.role === 'user'
                ? 'bg-teal-600 text-white rounded-br-md'
                : 'bg-white border border-slate-200 text-slate-700 rounded-bl-md shadow-sm'
            }`}
          >
            {m.role === 'assistant' && m.source === 'not-found' && (
              <p className="mb-2 flex items-start gap-1.5 text-amber-700 font-medium">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                Needs academy confirmation
              </p>
            )}
            <p>{m.text}</p>
          </div>
          {m.role === 'user' && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
              <User size={16} />
            </div>
          )}
        </div>
      ))}
      {thinking && (
        <div className="flex gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
            <Bot size={16} />
          </div>
          <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
            </span>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
