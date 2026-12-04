import React, { useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTED_PROMPTS = [
  'What skill gaps stand between me and my target path?',
  'Suggest one practical project to prove my strongest skill.',
  'How should I prioritize my active learning goals this month?',
];

export function GrowthAssistantPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { workspace, apiFetch } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const nextHistory: Message[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const data = await apiFetch<{ reply: string; advisoryNote: string }>(
        '/api/ai/assistant',
        {
          method: 'POST',
          body: JSON.stringify({
            question: trimmed,
            history: messages.slice(-6),
          }),
        }
      );
      setMessages([
        ...nextHistory,
        {
          role: 'assistant',
          content: `${data.reply}\n\nNote: ${data.advisoryNote}`,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Personal Growth Intelligence.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <aside
      aria-label="Personal Growth Intelligence"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#0B1024] border-l border-slate-800 shadow-2xl flex flex-col"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Personal Growth Intelligence
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Evidence-based guidance from your authorized profile
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Growth Intelligence panel"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {!workspace?.aiConfigured && (
        <div className="mx-5 mt-4 rounded-xl bg-amber-950/40 border border-amber-500/30 p-3 text-xs text-amber-200">
          AI recommendations are unavailable because GEMINI_API_KEY is not configured in server secrets. You can continue using all manual tracking, simulation, and evidence features.
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              Ask about your skill gaps, next project ideas, goal prioritization, or why specific pathways fit your demonstrated capabilities.
            </p>
            <div className="space-y-2">
              <p className="text-xs text-slate-400 font-medium">Suggested questions</p>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="w-full text-left text-xs text-slate-200 bg-slate-900/70 hover:bg-indigo-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-indigo-950/80 border border-indigo-700/40 text-slate-100 ml-8'
                  : 'bg-slate-900/70 border border-slate-800 text-slate-200 mr-4'
              }`}
            >
              {msg.content}
            </div>
          ))
        )}

        {loading && (
          <div className="rounded-xl px-4 py-3 text-xs text-cyan-300 bg-slate-900/50 border border-slate-800">
            Analyzing your demonstrated skills and goals...
          </div>
        )}

        {error && (
          <div className="rounded-xl px-4 py-3 text-xs text-rose-200 bg-rose-950/40 border border-rose-500/40">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-800 bg-[#080C1C]"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about skill gaps, projects, or goals..."
            className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-medium text-sm hover:bg-cyan-300 disabled:opacity-40 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-slate-500 mt-2">
          AI suggestions are advisory and based strictly on your authorized VYORA records.
        </p>
      </form>
    </aside>
  );
}
