import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, UserPlus, RotateCcw, WifiOff } from 'lucide-react';
import ChatMessages, { type ChatMessage } from '@/components/ChatMessages';
import LeadForm from '@/components/LeadForm';
import { getAssistantReply, isRemoteAssistantEnabled, MAX_HISTORY_TURNS, MAX_QUESTION_LENGTH, type ChatTurn } from '@/lib/api';
import { SUGGESTED_QUESTIONS, ACADEMY } from '@/config/academy';

const HISTORY_KEY = 'ilh_chat_history';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: `Assalam-o-Alaikum! I'm the ${ACADEMY.name} enquiry assistant. Ask me about courses, fees, timings or admissions — I'll answer from the academy's sample information, and if I don't know something, I'll say the academy needs to confirm it.`,
  source: 'knowledge-base',
};

function loadHistory(): ChatMessage[] {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? 'null');
    if (Array.isArray(saved) && saved.length > 0 && saved[0]?.id === 'welcome') return saved;
  } catch {
    // corrupted history — fall back to a fresh conversation
  }
  return [WELCOME];
}

interface Props {
  pendingQuestion: string | null;
  onPendingConsumed: () => void;
}

let idCounter = 0;
// Unique ids, even after a page reload (the saved history keeps its old ids).
const newId = (prefix: string): string => `${prefix}${Date.now()}-${idCounter++}`;

/** The last few chat turns (without the welcome message), sent to the backend as context. */
function buildHistory(messages: ChatMessage[]): ChatTurn[] {
  return messages
    .filter((m) => m.id !== 'welcome')
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({ role: m.role, content: m.text.slice(0, 2000) }));
}

export default function ChatView({ pendingQuestion, onPendingConsumed }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [prefilledQuestion, setPrefilledQuestion] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(messagesRef.current.slice(-40)));
  }, [messages]);

  // Scroll the enquiry form into view when it opens.
  useEffect(() => {
    if (showLeadForm) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [showLeadForm]);

  const ask = async (question: string) => {
    const trimmed = question.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!trimmed || thinking) return;
    // Context for the backend: the conversation so far, before this new question.
    const history = buildHistory(messagesRef.current);
    setNetworkError(null);
    setInput('');
    setMessages((m) => [...m, { id: newId('u'), role: 'user', text: trimmed }]);
    setThinking(true);
    try {
      const { reply } = await getAssistantReply(trimmed, history);
      setMessages((m) => [
        ...m,
        { id: newId('a'), role: 'assistant', text: reply.answer, source: reply.source },
      ]);
      // The backend says when the student wants to enrol: open the enquiry form.
      if (reply.showLeadForm && !leadSubmitted) {
        setPrefilledQuestion('');
        setShowLeadForm(true);
      }
    } catch (err) {
      setNetworkError(
        err instanceof Error && err.message
          ? err.message
          : 'Something went wrong while getting an answer. Please try again.',
      );
    } finally {
      setThinking(false);
    }
  };

  const openLeadForm = (question = '') => {
    setPrefilledQuestion(question);
    setShowLeadForm(true);
  };

  const clearChat = () => {
    if (!confirm('Clear this conversation?')) return;
    setMessages([WELCOME]);
    setShowLeadForm(false);
    setLeadSubmitted(false);
  };

  useEffect(() => {
    if (pendingQuestion === null) return;
    if (pendingQuestion === '') openLeadForm();
    else ask(pendingQuestion);
    onPendingConsumed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion]);

  return (
    <div className="mx-auto flex h-[calc(100vh-118px)] max-w-3xl flex-col px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between px-1 pb-2">
        <span className="text-xs text-slate-400">
          {isRemoteAssistantEnabled() ? 'Connected to academy assistant' : 'Prototype mode — sample academy data'}
        </span>
        <button
          onClick={clearChat}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
        >
          <RotateCcw size={12} /> Clear chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-6">
        <ChatMessages messages={messages} thinking={thinking} />

        {messages.length === 1 && (
          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">Try asking</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => ask(q)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-sm transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                >
                  <Sparkles size={12} className="text-teal-500" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {networkError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <WifiOff size={15} className="shrink-0" /> {networkError}
          </div>
        )}

        {showLeadForm && (
          <div className="mt-6" ref={formRef}>
            <LeadForm
              prefilledQuestion={prefilledQuestion}
              onClose={() => setShowLeadForm(false)}
              onSubmitted={(name) => {
                setLeadSubmitted(true);
                setMessages((m) => [
                  ...m,
                  {
                    id: newId('a'),
                    role: 'assistant',
                    text: `Thanks ${name.split(' ')[0]}! Your enquiry is saved (sample data). A counsellor will contact you soon.`,
                    source: 'knowledge-base',
                  },
                ]);
              }}
            />
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-4 flex items-center gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Ask about courses, fees, timings…"
          className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          disabled={!input.trim() || thinking}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white shadow-sm transition-colors hover:bg-teal-700 disabled:opacity-40"
        >
          <Send size={17} />
        </button>
        <button
          type="button"
          onClick={() => openLeadForm()}
          aria-label="Request a callback"
          title="Request a callback"
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50 sm:flex"
        >
          <UserPlus size={17} />
        </button>
      </form>
      <p className="mt-2 text-center text-xs text-slate-400">
        {isRemoteAssistantEnabled()
          ? 'Answers come from the academy\'s demo FAQ knowledge base. Answers marked "Needs academy confirmation" are not in the knowledge base.'
          : 'Prototype assistant with sample academy data — not a live AI. Answers marked "Needs academy confirmation" are not in the knowledge base.'}
      </p>
    </div>
  );
}
