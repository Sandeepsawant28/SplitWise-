import { useState, useRef, useEffect } from 'react';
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
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: "Hello! I'm your **ledger AI Assistant**. I have analyzed your groups, members, expenses, and simplified settlement balances.\n\nAsk me anything! For example: *\"Who do I owe?\"* or *\"Summarize my spending.\"*" 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleSend = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    const updatedMessages: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const apiHistory = updatedMessages.slice(1, -1);
      const res = await api.post('/chatbot', {
        message: text,
        history: apiHistory
      });

      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err.response?.data?.error || 'Sorry, I encountered an error connecting to the server.';
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `⚠️ **Connection Error**\n\n${errorMessage}` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (window.confirm('Clear your conversation history?')) {
      setMessages([
        { 
          role: 'assistant', 
          content: "Hello again! I've cleared our chat. How can I help you today?" 
        }
      ]);
    }
  };

  const FormattedText = ({ text }: { text: string }) => {
    const lines = text.split('\n');
    return (
      <>
        {lines.map((line, idx) => {
          if (line.trim() === '') {
            return <br key={idx} />;
          }
          return <div key={idx}>{parseBold(line)}</div>;
        })}
      </>
    );
  };

  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <b key={i}>{part.slice(2, -2)}</b>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  return (
    <>
      {!isOpen && (
        <button className="chat-toggle" onClick={() => setIsOpen(true)}>✦</button>
      )}

      <div className={`chat-panel ${isOpen ? 'open' : ''}`} id="chat-panel">
        <div className="chat-head">
          <div className="chat-icon">✦</div>
          <div className="chat-title-wrap">
            <div className="chat-title">ledger. Assistant <span className="dot"></span></div>
            <div className="chat-sub">Powered by Claude</div>
          </div>
          <div className="chat-head-actions">
            <span title="Clear" onClick={handleClear}>🗑</span>
            <span title="Expand">⤢</span>
            <span title="Close" onClick={() => setIsOpen(false)}>✕</span>
          </div>
        </div>

        <div className="chat-body">
          {messages.map((msg, index) => {
            const isBot = msg.role === 'assistant';
            return (
              <div key={index} className="chat-bubble" style={{ flexDirection: !isBot ? 'row-reverse' : 'row' }}>
                {isBot && <div className="chat-icon">✦</div>}
                <div className="chat-msg" style={!isBot ? { background: 'var(--grad)', border: 'none', color: '#fff', borderTopLeftRadius: '14px', borderTopRightRadius: '4px' } : {}}>
                  <FormattedText text={msg.content} />
                </div>
              </div>
            );
          })}
          
          {loading && (
            <div className="chat-bubble">
              <div className="chat-icon" style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}>✦</div>
              <div className="chat-msg">...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-suggestions">
          {QUICK_PROMPTS.map((prompt, i) => (
            <div 
              key={i} 
              className="chip-btn"
              onClick={() => {
                if (!loading) handleSend(prompt);
              }}
              style={{ opacity: loading ? 0.5 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {prompt}
            </div>
          ))}
        </div>

        <form 
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
        >
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Ask me a question..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <span className="chat-enter-hint">Enter ↵</span>
          <button type="submit" className="chat-send" disabled={!input.trim() || loading}>➤</button>
        </form>
      </div>
    </>
  );
}
