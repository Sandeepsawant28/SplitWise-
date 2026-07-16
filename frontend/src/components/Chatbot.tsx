import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Send, 
  X, 
  Trash2, 
  Copy, 
  Check, 
  Bot, 
  CornerDownLeft,
  Minimize2,
  Maximize2
} from 'lucide-react';
import api from '../services/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Summarize my balances',
  'Who do I owe money to?',
  'Show my active groups',
  'Give me a budgeting tip'
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Hello! I'm your **SplitWise AI Assistant**. I have analyzed your groups, members, expenses, and simplified settlement balances.\n\nAsk me anything! For example: *\"Who do I owe?\"* or *\"Summarize my spending.\"*" 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    // Add user message
    const updatedMessages: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      // We pass the history excluding the initial message to keep it clean
      const apiHistory = updatedMessages.slice(1, -1);
      const res = await api.post('/chatbot', {
        message: text,
        history: apiHistory
      });

      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.response?.data?.error || 'Sorry, I encountered an error connecting to the server. Please check your connection and ensure your API Key is set.';
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `⚠️ **Connection Error**\n\n${errorMessage}` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClear = () => {
    if (window.confirm('Clear your conversation history?')) {
      setMessages([
        { 
          role: 'assistant', 
          content: "Hello again! I've cleared our chat. How can I help you split, track, or calculate balances now?" 
        }
      ]);
    }
  };

  // Custom text formatter for parsing bold text, linebreaks, and list items
  const FormattedText = ({ text }: { text: string }) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-1 text-xs sm:text-sm text-zinc-300">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return <h4 key={idx} className="font-bold text-white pt-2 pb-0.5 font-display">{line.slice(4)}</h4>;
          }
          if (line.startsWith('## ')) {
            return <h3 key={idx} className="font-bold text-white text-sm sm:text-base pt-3 pb-1 font-display border-b border-white/5">{line.slice(3)}</h3>;
          }
          if (line.startsWith('# ')) {
            return <h2 key={idx} className="font-bold text-white text-base sm:text-lg pt-4 pb-1 font-display border-b border-white/10">{line.slice(2)}</h2>;
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2 py-0.5">
                <span className="text-purple-400 mt-1.5 font-bold text-xs select-none">•</span>
                <span className="flex-1">{parseBold(line.slice(2))}</span>
              </div>
            );
          }
          if (line.trim() === '') {
            return <div key={idx} className="h-1.5" />;
          }
          return <p key={idx} className="leading-relaxed py-0.5">{parseBold(line)}</p>;
        })}
      </div>
    );
  };

  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold font-display bg-white/5 px-1 py-0.2 rounded border border-white/5">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className={`glassmorphism-dark rounded-3xl overflow-hidden shadow-2xl border border-white/10 flex flex-col mb-4 bg-[#0a0a0f]/90 backdrop-blur-2xl transition-all duration-300 ${
              isExpanded 
                ? 'w-[calc(100vw-2rem)] h-[calc(100vh-8rem)] sm:w-[500px] sm:h-[680px]' 
                : 'w-[calc(100vw-2rem)] h-[480px] sm:w-[380px] sm:h-[520px]'
            }`}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/35 flex items-center justify-center text-purple-400">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-white font-display flex items-center gap-1.5">
                    SplitWise Assistant
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-zinc-400 font-medium font-display">Powered by GPT-4o-Mini</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleClear}
                  className="p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-rose-400 transition-colors"
                  title="Clear chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="hidden sm:block p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors"
                  title={isExpanded ? 'Minimize' : 'Maximize'}
                >
                  {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scroll-smooth">
              {messages.map((msg, index) => {
                const isBot = msg.role === 'assistant';
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    {isBot && (
                      <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 mt-0.5 select-none">
                        <Sparkles className="w-3.5 h-3.5" />
                      </div>
                    )}
                    
                    <div className="group relative max-w-[82%]">
                      <div className={`px-4 py-3 rounded-2xl text-xs sm:text-sm border transition-all duration-200 ${
                        isBot 
                          ? 'bg-white/3 border-white/5 text-zinc-300 rounded-tl-sm' 
                          : 'bg-gradient-to-br from-purple-600 to-fuchsia-600 border-purple-500/30 text-white rounded-tr-sm shadow-md'
                      }`}>
                        <FormattedText text={msg.content} />
                      </div>

                      {/* Copy Action Button */}
                      {isBot && (
                        <button
                          onClick={() => handleCopy(msg.content, index)}
                          className="absolute -right-7 top-1 p-1.5 rounded bg-zinc-900 border border-white/5 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-zinc-800 transition-all duration-200"
                          title="Copy response"
                        >
                          {copiedIndex === index ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Bot typing state */}
              {loading && (
                <div className="flex items-start gap-2.5 justify-start">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0 mt-0.5 animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/3 border border-white/5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions Chips */}
            <div className="px-5 pb-2 pt-1 flex flex-wrap gap-1.5 overflow-x-auto select-none border-t border-white/3 bg-[#0a0a0f]/40">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (!loading) handleSend(prompt);
                  }}
                  disabled={loading}
                  className="text-[10px] sm:text-xs px-2.5 py-1 rounded-full border border-white/5 bg-white/3 hover:bg-purple-500/10 hover:border-purple-500/30 hover:text-purple-300 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-zinc-400"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-4 border-t border-white/5 bg-[#0a0a0f]/80 flex gap-2.5 items-center"
            >
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me a question..."
                  disabled={loading}
                  className="w-full bg-white/3 border border-white/8 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 transition-all pr-12 disabled:opacity-50"
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 text-[10px] text-zinc-500 font-mono font-medium border border-white/5 px-1.5 py-0.5 rounded bg-zinc-950/60 pointer-events-none">
                  <span>Enter</span>
                  <CornerDownLeft className="w-2.5 h-2.5" />
                </div>
              </div>
              
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-600 hover:to-fuchsia-600 text-white font-bold transition-all duration-200 cursor-pointer shadow-lg shadow-purple-500/10 disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.03] active:scale-[0.97]"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button (FAB) */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative p-4 rounded-2xl bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white shadow-xl shadow-purple-500/15 flex items-center justify-center cursor-pointer border border-white/20 select-none overflow-hidden group`}
      >
        {/* Hover background glow ring */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl blur opacity-0 group-hover:opacity-60 transition duration-300" />
        
        {/* Real content */}
        <div className="relative flex items-center gap-2">
          {isOpen ? (
            <X className="w-5 h-5 animate-spin" style={{ animationDuration: '400ms', animationIterationCount: 1 }} />
          ) : (
            <>
              <Sparkles className="w-5 h-5 animate-pulse-glow" />
              <span className="font-semibold text-xs font-display tracking-wide max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out whitespace-nowrap">
                Ask AI Assistant
              </span>
            </>
          )}
        </div>
      </motion.button>
    </div>
  );
}
