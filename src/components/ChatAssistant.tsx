import React, { useState, useRef, useEffect } from 'react';
import { useApp } from './AppContext';
import { ChatMessage } from '../types';
import { Bot, User, Send, HelpCircle, Loader2, Info } from 'lucide-react';

export const ChatAssistant: React.FC = () => {
  const { token, showToast } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Namaste! I am Bhavadharini, your clinical AI DermaCare companion. I can help configure your active skincare routines, detail how active ingredients (like Retinol or Salicylic Acid) function, suggest dietary additions, or offer stress and hydration tips. Ask me anything!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollBottom();
  }, [messages, loading]);

  const promptChips = [
    "How do I introduce Retinol safely?",
    "Best routine for active pimples & large pores",
    "How does Niacinamide help combination skin?",
    "Recommend foods that improve skin elasticity"
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10) // Send last 10 messages for context keeping
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Chat failed');
      }

      const botMsg: ChatMessage = {
        id: 'bot-' + Math.random().toString(36).substr(2, 9),
        sender: 'bot',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (e: any) {
      console.error(e);
      showToast('Could not fetch chatbot response. Using offline backup advice.', 'info');
      
      const failsafeMsg: ChatMessage = {
        id: 'bot-fail',
        sender: 'bot',
        text: "I experienced a connection hiccup with the cloud models. To ensure your skin barrier stays protected: wash with a gentle, non-foaming pH balanced cleanser, hydrate with Hyaluronic Acid on damp skin, and seal with a Ceramide cream. How else can I assist?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, failsafeMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Render text with lightweight Markdown bold/bullets parsing
  const formatMsgText = (text: string) => {
    return text.split('\n').map((line, lineIdx) => {
      let content = line;
      
      // Parse markdown bullets: * or -
      const isBullet = content.trim().startsWith('* ') || content.trim().startsWith('- ');
      if (isBullet) {
        content = content.replace(/^[\*\-]\s+/, '');
      }

      // Parse markdown subheaders: ###
      const isHeader = content.trim().startsWith('### ') || content.trim().startsWith('## ');
      if (isHeader) {
        content = content.replace(/^#{2,3}\s+/, '');
      }

      // Parse markdown bold: **text**
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-extrabold text-slate-850 dark:text-slate-100">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }

      const renderedLine = parts.length > 0 ? parts : content;

      if (isHeader) {
        return <h4 key={lineIdx} className="text-sm font-bold text-slate-850 dark:text-slate-100 mt-3 mb-1.5">{renderedLine}</h4>;
      }
      
      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-4 list-disc text-slate-600 dark:text-slate-400 pl-1 py-0.5 text-xs">
            {renderedLine}
          </li>
        );
      }

      return <p key={lineIdx} className="text-xs leading-relaxed py-0.5">{renderedLine}</p>;
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm overflow-hidden flex flex-col h-[600px] transition-all duration-300">
      
      {/* 1. CHAT HEADER */}
      <div className="px-6 py-4 bg-gradient-to-r from-purple-600 via-pink-500 to-pink-400 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/25">
            <Bot className="w-5 h-5 text-white fill-current animate-pulse" />
          </div>
          <div>
            <h3 className="font-serif italic text-base tracking-tight">AI Skincare Companion</h3>
            <p className="text-[10px] text-pink-100 font-medium">Virtual Advisor • Active</p>
          </div>
        </div>
        
        <span className="text-[9px] font-bold tracking-widest uppercase bg-white/10 px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
          <Info className="w-3 h-3" /> Educational Assistant
        </span>
      </div>

      {/* 2. MESSAGES CONTEXT */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAF9FF] dark:bg-[#0E071E]/40">
        
        {/* Clinical Advice Notice */}
        <div className="p-4 bg-purple-50/50 dark:bg-purple-950/10 rounded-2xl border border-purple-100/30 dark:border-purple-900/20 flex gap-3 text-purple-700 dark:text-purple-300">
          <HelpCircle className="w-5 h-5 shrink-0 mt-0.5 text-pink-500" />
          <p className="text-[10px] leading-relaxed">
            <strong>Dermatological Safety Notice:</strong> AI advice is structured for education and cosmetic routine personalization. It is not a clinical medical analysis, diagnosis, or prescription. Consult local health providers for chronic skin conditions.
          </p>
        </div>

        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}>
              
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs ${isBot ? 'bg-pink-100 dark:bg-pink-950/45 text-pink-500' : 'bg-purple-100 dark:bg-purple-950/45 text-purple-600'}`}>
                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              <div className="space-y-1">
                <div className={`px-4 py-3 rounded-2xl border text-[#2D1B4E] dark:text-purple-100 shadow-sm ${isBot ? 'bg-white dark:bg-[#120B24] border-purple-100/40 dark:border-purple-950/20 rounded-tl-none' : 'bg-gradient-to-r from-purple-600 to-pink-500 border-transparent text-white rounded-tr-none'}`}>
                  {isBot ? (
                    <div className="space-y-1 text-xs">{formatMsgText(msg.text)}</div>
                  ) : (
                    <p className="text-xs leading-relaxed text-white">{msg.text}</p>
                  )}
                </div>
                <span className={`block text-[8px] text-purple-400 uppercase font-bold px-1 ${isBot ? 'text-left' : 'text-right'}`}>
                  {msg.timestamp}
                </span>
              </div>

            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex gap-3 mr-auto max-w-[85%]">
            <div className="w-8 h-8 rounded-full shrink-0 bg-pink-100 dark:bg-pink-950/40 text-pink-500 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="px-4 py-3 rounded-2xl border border-purple-100/40 dark:border-purple-950/20 bg-white dark:bg-[#120B24] rounded-tl-none flex items-center gap-2 shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
              <span className="text-xs text-purple-400 font-medium">Bhavadharini is analyzing coordinates...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 3. INPUT CHIPS */}
      <div className="px-6 py-2.5 border-t border-purple-100/30 dark:border-purple-950/40 bg-white dark:bg-[#120B24] overflow-x-auto flex gap-2 scrollbar-none">
        {promptChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(chip)}
            disabled={loading}
            className="whitespace-nowrap px-3.5 py-1.5 bg-[#FAF9FF] hover:bg-purple-50 dark:bg-[#0E071E] dark:hover:bg-purple-950/25 rounded-full border border-purple-100 dark:border-purple-900/30 text-[10px] text-purple-400 dark:text-purple-300 hover:text-pink-500 dark:hover:text-pink-400 font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-purple-400" /> {chip}
          </button>
        ))}
      </div>

      {/* 4. CHAT INPUT */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }} 
        className="p-4 border-t border-purple-100/30 dark:border-purple-950/40 bg-white dark:bg-[#120B24] flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about active ingredients, dry skin, diet..."
          className="flex-1 px-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 text-xs focus:outline-none focus:border-pink-300 transition"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white rounded-full flex items-center justify-center transition shadow shadow-pink-500/20 disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
