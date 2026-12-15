import { useState } from 'react';
import Header, { type View } from '@/components/Header';
import ChatView from '@/components/ChatView';
import FaqView from '@/components/FaqView';
import AdminView from '@/components/AdminView';

export default function App() {
  const [view, setView] = useState<View>('chat');
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);

  const askInChat = (question: string) => {
    setPendingQuestion(question);
    setView('chat');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Header view={view} onNavigate={setView} />
      <main>
        {view === 'chat' && (
          <ChatView
            pendingQuestion={pendingQuestion}
            onPendingConsumed={() => setPendingQuestion(null)}
          />
        )}
        {view === 'faqs' && <FaqView onAskInChat={askInChat} />}
        {view === 'admin' && <AdminView />}
      </main>
    </div>
  );
}
