import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, User, Loader2, Sparkles } from 'lucide-react';
import api from '../services/api';

const Chatbot = ({ context }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [history, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userMessage = { role: 'user', content: message };
    setHistory(prev => [...prev, userMessage]);
    setMessage('');
    setLoading(true);

    try {
      const res = await api.post('/api/ai/chat', {
        message: message,
        context: context,
        history: history.slice(-5) // Send last 5 messages for context
      });

      const aiMessage = { role: 'assistant', content: res.data.answer };
      setHistory(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      let errorMsg = "Sorry, I'm having trouble connecting to my brain right now. Please try again later.";

      if (err.response?.status === 429 || err.response?.data?.error?.includes('quota')) {
        errorMsg = "AI Quota Exhausted! 🚦 The free tier limit has been reached. Please wait a minute and try again.";
      }

      setHistory(prev => [...prev, {
        role: 'assistant',
        content: errorMsg
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-container">
      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window">
          {/* Header */}
          <div className="chat-header">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Bot size={22} className="text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm tracking-tight">DataInsight AI</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Active Assistant</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {history.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4 border border-indigo-500/20">
                  <Sparkles size={32} className="text-indigo-400" />
                </div>
                <h4 className="text-slate-200 font-semibold mb-2">How can I help today?</h4>
                <p className="text-slate-400 text-xs leading-relaxed max-w-[240px]">
                  I'm your professional data analyst. Ask me to find trends, explain columns, or summarize your dataset.
                </p>
                <div className="mt-8 w-full space-y-2.5">
                  {["Analyze current trends", "Find data anomalies", "Explain this dataset"].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setMessage(q)}
                      className="w-full text-center p-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 border border-white/5 transition-all font-medium"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.map((msg, i) => (
              <div key={i} className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                {msg.content}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble chat-bubble-ai flex items-center gap-1.5 py-3">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSubmit} className="chat-input-area">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message DataInsight AI..."
              className="chat-input"
            />
            <button
              type="submit"
              disabled={!message.trim() || loading}
              className="chat-send-btn shadow-lg shadow-indigo-500/20"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chatbot-toggle shadow-[0_8px_32px_rgba(99,102,241,0.3)]"
      >
        {isOpen ? <X size={26} /> : <MessageSquare size={26} />}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 border-4 border-[#0f172a] rounded-full shadow-lg shadow-emerald-500/20"></span>
        )}
      </button>
    </div>
  );
};

export default Chatbot;
