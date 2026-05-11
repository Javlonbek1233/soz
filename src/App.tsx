import React, { useState } from "react";
import { Search, Volume2, Heart, History, BookOpen, Brain, MessageSquare, Menu, X, User, LogIn, ChevronRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "./hooks/useAuth";
import { useDictionary } from "./hooks/useDictionary";
import { cn } from "./lib/utils";
import ReactMarkdown from "react-markdown";
import { chatWithAssistant } from "./services/aiService";
import { getDailyWord } from "./services/dictionary";

// Components
const Navbar = ({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) => {
  const { user, profile, signIn, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <button onClick={() => setActiveTab("dictionary")} className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
              <BookOpen size={24} />
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">LexiAI</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setActiveTab("dictionary")} 
              className={cn("text-sm font-medium transition-colors cursor-pointer", activeTab === "dictionary" ? "text-indigo-600" : "text-gray-600 hover:text-indigo-600")}
            >
              Dictionary
            </button>
            {user && (
              <>
                <button 
                  onClick={() => setActiveTab("favorites")} 
                  className={cn("text-sm font-medium transition-colors cursor-pointer", activeTab === "favorites" ? "text-indigo-600" : "text-gray-600 hover:text-indigo-600")}
                >
                  Favorites
                </button>
                <button 
                  onClick={() => setActiveTab("history")} 
                  className={cn("text-sm font-medium transition-colors cursor-pointer", activeTab === "history" ? "text-indigo-600" : "text-gray-600 hover:text-indigo-600")}
                >
                  History
                </button>
                <button 
                  onClick={() => setActiveTab("quiz")} 
                  className={cn("text-sm font-medium transition-colors cursor-pointer", activeTab === "quiz" ? "text-indigo-600" : "text-gray-600 hover:text-indigo-600")}
                >
                  Quiz
                </button>
              </>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
                  <Sparkles size={14} className="text-indigo-600" />
                  <span className="text-xs font-bold text-indigo-700">{profile?.streak} Streak</span>
                </div>
                <button onClick={() => logout()} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <img src={user.photoURL || ""} alt="Profile" className="w-8 h-8 rounded-full border border-gray-200" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => signIn()}
                className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-full font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
              >
                <LogIn size={18} />
                Sign In
              </button>
            )}
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 px-4 py-4"
          >
            <div className="flex flex-col gap-4 text-center">
              <button onClick={() => { setActiveTab("dictionary"); setIsOpen(false); }} className="text-lg font-medium text-gray-900 border-b border-gray-50 py-2">Dictionary</button>
              {user && (
                <>
                  <button onClick={() => { setActiveTab("favorites"); setIsOpen(false); }} className="text-lg font-medium text-gray-900 border-b border-gray-50 py-2">Favorites</button>
                  <button onClick={() => { setActiveTab("history"); setIsOpen(false); }} className="text-lg font-medium text-gray-900 border-b border-gray-50 py-2">History</button>
                  <button onClick={() => { setActiveTab("quiz"); setIsOpen(false); }} className="text-lg font-medium text-gray-900 border-b border-gray-50 py-2">Quiz</button>
                </>
              )}
              {!user && (
                <button 
                  onClick={() => signIn()}
                  className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-medium w-full mt-2"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    { role: "model", content: "Salom! Men LexiAI yordamchisiman. Sizga qanday yordam bera olaman?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    
    try {
      const response = await chatWithAssistant(input, []);
      setMessages(prev => [...prev, { role: "model", content: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "model", content: "Kechirasiz, xatolik yuz berdi." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white w-[350px] h-[500px] mb-4 rounded-2xl shadow-2xl flex flex-col border border-gray-100 overflow-hidden"
          >
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Brain size={20} />
                <span className="font-bold">LexiAI Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)}><X size={20} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed",
                    m.role === "user" ? "bg-indigo-600 text-white rounded-tr-none" : "bg-white text-gray-800 shadow-sm rounded-tl-none border border-gray-100"
                  )}>
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {loading && <div className="text-xs text-gray-400 italic">Javob yozilmoqda...</div>}
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Xabar yozing..."
                  className="flex-1 text-sm bg-gray-50 border-gray-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                />
                <button 
                  onClick={sendMessage}
                  className="bg-indigo-600 text-white p-2 rounded-xl"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform active:scale-95"
      >
        <MessageSquare size={28} />
      </button>
    </div>
  );
};

export default function App() {
  const { user, profile, signIn } = useAuth();
  const { searchWord, toggleFavorite, getFavorites, getHistory, loading: dictLoading } = useDictionary();
  const [activeTab, setActiveTab] = useState("dictionary");
  const [searchTerm, setSearchTerm] = useState("");
  const [targetLang, setTargetLang] = useState("Uzbek");
  const [result, setResult] = useState<any>(null);
  const [dailyWord, setDailyWord] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  const languages = ["Uzbek", "Russian", "English", "Spanish", "German", "French", "Turkish"];

  React.useEffect(() => {
    getDailyWord().then(setDailyWord);
  }, []);

  React.useEffect(() => {
    if (user) {
      if (activeTab === "favorites") {
        getFavorites().then(setFavorites);
      } else if (activeTab === "history") {
        getHistory().then(setHistory);
      }
    }
  }, [user, activeTab]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setActiveTab("dictionary");
    const res = await searchWord(searchTerm, targetLang);
    if (res) {
      setResult(res);
      setIsFavorite(false);
    }
  };

  const playAudio = (url?: string) => {
    if (url) new Audio(url).play();
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] font-sans text-gray-900 selection:bg-indigo-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <ChatBot />
      
      <main className="max-w-4xl mx-auto px-4 pt-32 pb-20">
        {activeTab === "dictionary" && (
          <>
            {/* Hero Section */}
            <div className="text-center mb-12">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight text-indigo-950"
              >
                Har qanday so'zni <span className="text-indigo-600">mukammal</span> o'rganing
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-lg text-gray-500 mb-8 max-w-2xl mx-auto"
              >
                AI yordamida ishlovchi lug'at, tarjimon va shaxsiy til o'rganish bo'yicha yordamchingiz.
              </motion.p>
              
              {/* Search Bar */}
              <div className="relative max-w-2xl mx-auto mb-12">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1 group">
                    <div className="absolute inset-x-0 bottom-0 h-4 bg-indigo-500/10 blur-xl rounded-full scale-90 group-focus-within:scale-100 transition-transform"></div>
                    <input 
                      type="text" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      placeholder="Inglizcha so'z qidirish..."
                      className="w-full h-16 bg-white border-2 border-indigo-50 rounded-2xl px-14 text-lg font-medium shadow-sm transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none"
                    />
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={24} />
                  </div>
                  
                  <div className="flex gap-2">
                    <select 
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="h-16 bg-white border-2 border-indigo-50 rounded-2xl px-4 font-bold text-indigo-600 shadow-sm focus:border-indigo-500 outline-none appearance-none cursor-pointer"
                    >
                      {languages.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                    
                    <button 
                      onClick={handleSearch}
                      className="h-16 bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2 shadow-xl shadow-indigo-100 cursor-pointer"
                    >
                      {dictLoading ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <>
                          <span>Search</span>
                          <ChevronRight size={20} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {!result && dailyWord && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 max-w-md mx-auto"
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Sparkles size={16} className="text-indigo-600" />
                    <span className="text-xs font-bold text-indigo-700 uppercase tracking-widest">Kunlik yangi so'z</span>
                  </div>
                  <h3 className="text-2xl font-black text-indigo-900 mb-1">{dailyWord.word}</h3>
                  <p className="text-indigo-800/70 text-sm italic mb-3">"{dailyWord.definition}"</p>
                  <button 
                    onClick={() => { setSearchTerm(dailyWord.word); handleSearch(); }}
                    className="text-xs font-bold text-indigo-600 underline decoration-indigo-200 underline-offset-4 hover:decoration-indigo-600 transition-all cursor-pointer"
                  >
                    Batafsil ko'rish
                  </button>
                </motion.div>
              )}
            </div>

            {/* Results Section */}
            <AnimatePresence mode="wait">
              {result && (
                <motion.div 
                  key={result.definition?.word || searchTerm}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Word Header */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-100 pb-8">
                    <div>
                      <div className="flex items-center gap-4 mb-2">
                        <h2 className="text-5xl font-black text-gray-900 leading-none">{result.definition?.word || searchTerm}</h2>
                        <button 
                          onClick={async () => {
                            const saved = await toggleFavorite(searchTerm, result.aiData?.translation || "");
                            setIsFavorite(saved);
                          }}
                          className={cn(
                            "p-3 rounded-full transition-all active:scale-90 cursor-pointer",
                            isFavorite ? "bg-rose-50 text-rose-500 shadow-rose-100 shadow-lg" : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                          )}
                        >
                          <Heart size={24} fill={isFavorite ? "currentColor" : "none"} />
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-gray-500 font-mono text-lg">
                        {result.definition?.phonetic && <span>{result.definition.phonetic}</span>}
                        {result.definition?.phonetics?.find((p: any) => p.audio) && (
                          <button 
                            onClick={() => playAudio(result.definition.phonetics.find((p: any) => p.audio).audio)}
                            className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-colors cursor-pointer"
                          >
                            <Volume2 size={20} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-xl shadow-indigo-100 flex-1 md:max-w-[400px]">
                      <div className="flex items-center gap-2 mb-2 opacity-80 uppercase text-[10px] font-bold tracking-[0.2em]">
                        <Sparkles size={12} />
                        AI Tarjimasi
                      </div>
                      <div className="text-3xl font-black mb-2">{result.aiData?.translation}</div>
                      <p className="text-indigo-100 text-sm leading-relaxed">{result.aiData?.explanation}</p>
                    </div>
                  </div>

                  {/* Meanings */}
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <BookOpen size={14} /> Ta'riflar
                      </h4>
                      {result.definition?.meanings.map((meaning: any, i: number) => (
                        <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                          <span className="text-xs font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded-md mb-3 inline-block">
                            {meaning.partOfSpeech}
                          </span>
                          <div className="space-y-4">
                            {meaning.definitions.slice(0, 2).map((def: any, j: number) => (
                              <div key={j} className="border-l-2 border-indigo-100 pl-4">
                                <p className="text-gray-800 font-medium mb-2">{def.definition}</p>
                                {def.example && <p className="text-gray-400 text-sm italic">"{def.example}"</p>}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Brain size={14} /> Misollar & Bog'liqlik
                      </h4>
                      
                      {/* AI Examples */}
                      <div className="bg-gray-900 p-6 rounded-3xl text-white shadow-xl">
                        <div className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-[0.15em]">AI Misollar</div>
                        <div className="space-y-4">
                          {result.aiData?.examples.map((ex: any, i: number) => (
                            <div key={i} className="group cursor-help">
                              <p className="text-indigo-200 font-medium mb-1 group-hover:text-white transition-colors">{ex.original}</p>
                              <p className="text-gray-500 text-sm italic">{ex.translated}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Synonyms */}
                      {(result.definition?.meanings[0]?.synonyms?.length > 0) && (
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                          <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Sinonimlar</div>
                          <div className="flex flex-wrap gap-2">
                            {result.definition.meanings[0].synonyms.slice(0, 5).map((s: string) => (
                              <button key={s} onClick={() => { setSearchTerm(s); handleSearch(); }} className="px-3 py-1 bg-gray-50 text-gray-600 rounded-full text-xs font-medium hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer">
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}

        {activeTab === "favorites" && (
          <div className="space-y-8">
            <h2 className="text-3xl font-black text-indigo-950">Sevimli so'zlar</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {favorites.length > 0 ? favorites.map((fav) => (
                <div key={fav.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center group hover:border-indigo-200 transition-all">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{fav.word}</h3>
                    <p className="text-gray-500 text-sm">{fav.definition}</p>
                  </div>
                  <button 
                    onClick={() => { setSearchTerm(fav.word); handleSearch(); }}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <Search size={20} />
                  </button>
                </div>
              )) : (
                <p className="text-gray-400 col-span-2 text-center py-12 italic">Hozircha sevimlilar yo'q.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-8">
            <h2 className="text-3xl font-black text-indigo-950">Qidiruv tarixi</h2>
            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
              {history.length > 0 ? history.map((item, i) => (
                <div key={item.id} className={cn("p-6 flex justify-between items-center transition-all hover:bg-gray-50", i !== history.length - 1 && "border-b border-gray-50")}>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{item.word}</h3>
                    <p className="text-gray-400 text-xs">{new Date(item.timestamp?.toDate()).toLocaleString()}</p>
                  </div>
                  <button 
                    onClick={() => { setSearchTerm(item.word); handleSearch(); }}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )) : (
                <p className="text-gray-400 text-center py-12 italic">Tarix hali bo'sh.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="max-w-2xl mx-auto py-12 text-center">
            <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center text-indigo-600 mx-auto mb-6">
              <Brain size={40} />
            </div>
            <h2 className="text-3xl font-black text-indigo-950 mb-4">Quiz Mode</h2>
            <p className="text-gray-500 mb-8">AI sizning o'rgangan so'zlaringiz asosida testlar yaratadi.</p>
            <button className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:scale-105 transition-all shadow-xl shadow-indigo-100 cursor-not-allowed opacity-50">
              Tez orada...
            </button>
          </div>
        )}

        {/* Auth Required Features */}
        {!user && !result && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-20 p-12 bg-indigo-600 rounded-[40px] text-center text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Sparkles size={160} />
            </div>
            <h2 className="text-3xl font-black mb-4">O'rganishni keyingi bosqichga olib chiqing</h2>
            <p className="text-indigo-100 mb-8 max-w-md mx-auto">
              Sevimli so'zlar ro'yxati, shaxsiy yutuqlar, streak tizimi va AI quizlaridan foydalanish uchun ro'yxatdan o'ting.
            </p>
            <button 
              onClick={() => signIn()}
              className="bg-white text-indigo-600 px-8 py-4 rounded-2xl font-black text-lg hover:scale-105 transition-transform active:scale-95 shadow-xl"
            >
              Google orqali ro'yxatdan o'tish
            </button>
          </motion.div>
        )}
      </main>

      <footer className="border-t border-gray-100 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4 opacity-50">
            <BookOpen size={20} />
            <span className="font-bold">LexiAI</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 LexiAI. Barcha huquqlar himoyalangan.</p>
        </div>
      </footer>
    </div>
  );
}
