import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, Clipboard, ArrowRight } from 'lucide-react';
import { db } from '../services/database.ts';

interface Message {
  role: 'bot' | 'user';
  content: string;
  extractedForm?: any;
}

interface AIConsultantProps {
  onPreFillInteraction?: (form: any) => void;
}

const AIConsultant: React.FC<AIConsultantProps> = ({ onPreFillInteraction }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'bot', 
      content: "Hello! I am your AI-First CRM Assistant powered by MedCRM. I have access to clinical HCP histories, shared materials levels, and previous meetings.\n\nTry telling me something like:\n* **\"Log interaction with Dr. Kumar regarding Glycomet brochures. He was very positive and follow up next Tuesday.\"**\n* **\"Suggest follow-ups for our registered HCPs.\"**\n* **\"Search previous meeting discussions about Cardivas.\"**" 
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setLoading(true);

    try {
      const response = await db.aiChat(userText);
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: response.reply,
        extractedForm: response.extractedForm 
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: "Sorry, I had trouble processing that action log. Please verify your connection." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100 bg-indigo-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Bot className="text-white w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800">AI CRM Assistant</h2>
            <p className="text-xs text-indigo-600 font-medium">LangGraph Agent Node</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-semibold">
          <Sparkles className="w-4 h-4" />
          AGENT ACTIVE
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-indigo-100 text-indigo-700' : 'bg-white border border-slate-200 text-slate-600 shadow-sm'
              }`}>
                {msg.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
              </div>
              <div className="space-y-3">
                <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-slate-900 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none prose prose-slate markdown-body'
                }`}>
                  {msg.content.split('\n').map((line, i) => (
                    <p key={i} className={i !== 0 ? 'mt-2' : ''}>
                      {line}
                    </p>
                  ))}
                </div>

                {msg.extractedForm && (
                  <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-indigo-700">
                      <Clipboard className="w-4 h-4" />
                      <span className="text-xs font-extrabold uppercase tracking-wider">Extracted CRM Interaction Details</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
                      <div><strong className="text-slate-700">HCP:</strong> {msg.extractedForm.hcpName}</div>
                      <div><strong className="text-slate-700">Medium:</strong> {msg.extractedForm.interactionType}</div>
                      <div className="col-span-2"><strong className="text-slate-700">Topics:</strong> {msg.extractedForm.topics}</div>
                      <div className="col-span-2"><strong className="text-slate-700">Sentiment:</strong> {msg.extractedForm.sentiment}</div>
                      <div className="col-span-2"><strong className="text-slate-700">Follow-up:</strong> {msg.extractedForm.followUpDate}</div>
                    </div>
                    {onPreFillInteraction && (
                      <button 
                        onClick={() => onPreFillInteraction(msg.extractedForm)}
                        className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md"
                      >
                        Autofill Interaction Log
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3 items-center">
              <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
              </div>
              <p className="text-slate-400 text-sm italic">Agent thinking and matching tools...</p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 border-t border-slate-100 bg-white">
        <div className="flex gap-4">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your action log or question to CRM assistant..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-semibold"
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            Ask CRM
          </button>
        </div>
      </form>
    </div>
  );
};

export default AIConsultant;
export { AIConsultant as AIConsultant };
