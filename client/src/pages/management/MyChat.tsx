import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Paperclip, Smile, MoreHorizontal, 
  Hash, Search, X, FileIcon, ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// --- DICTIONNAIRE D'EMOJIS CATÉGORISÉ ---
const EMOJI_CATEGORIES = {
  Sourires: ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "😉", "😌", "😍", "🥰", "😘"],
  Gestes: ["👍", "👎", "👌", "🤝", "👏", "🙌", "👋", "👊", "🤞", "✌️", "🙏", "💪", "👊"],
  Business: ["🚀", "🎯", "📊", "📈", "📉", "💼", "🏢", "📅", "📝", "✅", "⚠️", "🔥", "💡", "💰"],
  Transport: ["🛺", "🛵", "🚲", "🚗", "🚚", "🗺️", "📍", "⛽", "🚧", "🚦", "🏁"]
};

export default function MyChat() {
  const { userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Sourires');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSendMessage = (text: string, type = 'text') => {
    if (!text.trim()) return;
    const newMessage = {
      id: Date.now(),
      user: userProfile?.nom_complet || 'Moi',
      text: text,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
      type
    };
    setMessages(prev => [...prev, newMessage]);
    setInput('');
    setShowEmojiPicker(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSendMessage(`📁 Fichier : ${file.name}`, 'file');
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] flex flex-col animate-in fade-in duration-700 relative">
      
      {/* HEADER SECTION */}
      <div className="bg-white border border-slate-200 border-b-0 rounded-t-[2.5rem] p-6 flex items-center justify-between shadow-sm z-20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-600 rounded-2xl text-white shadow-lg">
            <Hash size={24} strokeWidth={3} />
          </div>
          {!isSearchOpen ? (
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight uppercase leading-none">Canal <span className="text-orange-600">Interne</span></h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Échanges sécurisés Messay</p>
            </div>
          ) : (
            <input 
              autoFocus type="text" placeholder="Rechercher..."
              className="bg-slate-100 border-none rounded-xl px-4 py-2 text-sm font-bold w-64 outline-none"
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            />
          )}
        </div>
        <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="p-2.5 text-slate-400 hover:text-orange-600 transition-all">
          {isSearchOpen ? <X size={20} /> : <Search size={20} />}
        </button>
      </div>

      {/* CHAT AREA */}
      <div ref={scrollRef} className="flex-1 bg-white border-x border-slate-200 overflow-y-auto p-8 space-y-6 custom-scrollbar">
        {messages.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase())).map((msg: any) => (
          <div key={msg.id} className={`flex ${msg.isMe ? 'justify-end' : 'justify-start'} animate-in zoom-in-95 duration-200`}>
            <div className={`p-4 rounded-[1.5rem] text-sm font-medium shadow-sm max-w-md ${msg.isMe ? 'bg-slate-900 text-white rounded-br-none' : 'bg-slate-100 text-slate-700 rounded-bl-none'}`}>
              {msg.text}
              <p className={`text-[8px] mt-1 opacity-50 ${msg.isMe ? 'text-right' : 'text-left'}`}>{msg.time}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER & EMOJI PICKER */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-[2.5rem] p-6 shadow-xl relative z-30">
        
        {/* --- EMOJI PICKER MODAL --- */}
        {showEmojiPicker && (
          <div className="absolute bottom-32 left-6 w-80 bg-white border border-slate-200 shadow-2xl rounded-[2rem] overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            {/* Tabs de catégories */}
            <div className="flex bg-slate-50 border-b border-slate-100 p-2 overflow-x-auto no-scrollbar">
              {Object.keys(EMOJI_CATEGORIES).map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-orange-600 text-white shadow-md' : 'text-slate-400'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {/* Grille d'emojis */}
            <div className="p-4 grid grid-cols-5 gap-2 h-48 overflow-y-auto custom-scrollbar">
              {EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES].map(emoji => (
                <button 
                  key={emoji} 
                  onClick={() => setInput(prev => prev + emoji)}
                  className="text-2xl hover:bg-slate-50 p-2 rounded-xl transition-all active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="bg-slate-50 border border-slate-100 rounded-2xl p-2 flex items-center gap-2">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-400 hover:text-orange-600 transition-colors"><Paperclip size={20} /></button>
          <input 
            type="text" value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="Écrire au département..."
            className="flex-1 bg-transparent border-none outline-none py-3 px-2 text-sm font-bold text-slate-900"
          />
          <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={`p-3 transition-colors ${showEmojiPicker ? 'text-orange-600' : 'text-slate-400 hover:text-orange-600'}`}><Smile size={20} /></button>
          <button type="submit" disabled={!input.trim()} className="bg-slate-900 text-white p-4 rounded-xl hover:bg-orange-600 transition-all shadow-lg active:scale-95"><Send size={20} /></button>
        </form>
      </div>
    </div>
  );
}