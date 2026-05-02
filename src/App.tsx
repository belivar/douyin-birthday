/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, History, Star, Sparkles, Send, Trash2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Initialization of Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface ScoreEntry {
  id: string;
  birthday: string;
  score: number;
  fortune: string;
  timestamp: number;
}

// Deterministic score calculation based on date string
const calculateScore = (dateStr: string): number => {
  const nums = dateStr.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < nums.length; i++) {
    sum += parseInt(nums[i]);
  }
  // Base score 60-100 to make it look "positiive" for streamers
  const score = 60 + (sum % 41); 
  return score;
};

export default function App() {
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [currentBirthday, setCurrentBirthday] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top when a new entry is added (since we want latest at top)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [entries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBirthday || isLoading) return;

    setIsLoading(true);
    const score = calculateScore(currentBirthday);

    try {
      // Use Gemini to generate a short catchy fortune in Chinese
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `你是一个抖音直播间的算命大师。给一个生日为 ${currentBirthday}，得分为 ${score}/100 的人写一句简短、押韵、幽默且富有洞察力的15字以内的好运感言。直接返回感言内容，不要其他废话。`,
      });

      const fortune = response.text || "今日运势极佳，心想事成！";

      const newEntry: ScoreEntry = {
        id: Math.random().toString(36).substring(7),
        birthday: currentBirthday,
        score,
        fortune,
        timestamp: Date.now(),
      };

      setEntries(prev => [newEntry, ...prev]);
      setCurrentBirthday('');
    } catch (error) {
      console.error("Gemini Error:", error);
      // Fallback
      const newEntry: ScoreEntry = {
        id: Math.random().toString(36).substring(7),
        birthday: currentBirthday,
        score,
        fortune: "星光闪烁，未来可期！",
        timestamp: Date.now(),
      };
      setEntries(prev => [newEntry, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (confirm('确定清空所有历史记录吗？')) {
      setEntries([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#1A1A1A] font-sans overflow-hidden flex flex-col md:flex-row">
      
      {/* Main Display Area (Optimized for 9:16 vertical stream) */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-6 border-r border-[#00000008]">
        
        {/* Background Gradients (Light Warm Recipe) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-200/30 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-200/30 blur-[120px] rounded-full" />
          <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-yellow-100/40 blur-[100px] rounded-full" />
        </div>

        {/* Floating Elements (Live Vibe) */}
        <div className="absolute top-10 flex items-center space-x-2 px-4 py-2 bg-white/60 backdrop-blur-md rounded-full border border-orange-100 z-20 shadow-sm">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-semibold opacity-60">播报中 LIVE</span>
        </div>

        <div className="z-10 w-full max-w-md flex flex-col items-center">
          <AnimatePresence mode="wait">
            {entries.length > 0 ? (
              <motion.div
                key={entries[0].id}
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.1, y: -20 }}
                transition={{ type: "spring", damping: 12, stiffness: 100 }}
                className="w-full flex flex-col items-center text-center space-y-8"
              >
                <div className="space-y-2">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    className="text-xs uppercase tracking-[0.4em] font-mono text-stone-500"
                  >
                    出生日期 Birthday
                  </motion.div>
                  <div className="text-4xl md:text-5xl font-serif font-black tracking-tight bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent italic">
                    {entries[0].birthday}
                  </div>
                </div>

                <div className="relative">
                  {/* Score Glow */}
                  <div className="absolute inset-0 bg-orange-500/5 blur-[60px] rounded-full scale-150" />
                  <motion.div 
                    initial={{ scale: 0.5, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="relative text-9xl md:text-[12rem] font-black tracking-tighter leading-none text-[#E63946]"
                  >
                    {entries[0].score}
                    <span className="text-2xl md:text-3xl font-normal absolute -top-4 -right-8 opacity-20 text-stone-900">pts</span>
                  </motion.div>
                </div>

                <div className="max-w-xs space-y-4">
                  <div className="h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-xl md:text-2xl text-stone-700 leading-relaxed font-serif font-medium italic"
                  >
                    "{entries[0].fortune}"
                  </motion.p>
                  <div className="h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center space-y-4"
              >
                <div className="p-8 rounded-full bg-orange-50 border border-orange-100 inline-block shadow-inner">
                  <Star size={48} className="text-orange-400 animate-pulse" />
                </div>
                <h2 className="text-2xl font-light tracking-wide text-stone-400 font-serif">等待大师输入...</h2>
                <p className="text-sm text-stone-300 uppercase tracking-widest">Birthday Spirit Score</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Controls (Floating at bottom for easy access) */}
        <div className="mt-auto w-full max-w-sm z-30 pt-10 px-4">
          <form onSubmit={handleSubmit} className="relative group">
            <input
              type="text"
              placeholder="输入生日 (如: 0520)"
              value={currentBirthday}
              onChange={(e) => setCurrentBirthday(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-2xl px-6 py-5 text-xl text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-400/50 transition-all placeholder:text-stone-300 shadow-lg shadow-orange-900/5"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !currentBirthday}
              className="absolute right-3 top-3 h-[calc(100%-1.5rem)] px-6 bg-[#E63946] text-white rounded-xl font-bold hover:bg-orange-600 transition-colors flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="font-serif italic text-lg">批算</span>
              )}
            </button>
          </form>
          <p className="mt-4 text-center text-[10px] text-stone-400 uppercase tracking-[0.2em] font-bold">
            输入生日，即刻揭晓天机
          </p>
        </div>
      </div>

      {/* History Sidebar/Section */}
      <div className="w-full md:w-80 bg-[#FAF7F2] flex flex-col h-[50vh] md:h-screen border-t md:border-t-0 md:border-l border-stone-200">
        <div className="p-6 flex items-center justify-between border-b border-stone-100">
          <div className="flex items-center space-x-2">
            <History size={18} className="text-stone-400" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500">批算记录 History</h3>
          </div>
          <button 
            onClick={clearHistory}
            className="p-2 hover:bg-red-50 rounded-lg text-stone-300 hover:text-red-400 transition-all"
            title="Clear History"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar"
        >
          <AnimatePresence initial={false}>
            {entries.slice(1).map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-white border border-stone-100 rounded-xl transition-all group shadow-sm hover:shadow-md"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-sm font-bold text-stone-700">{entry.birthday}</span>
                  <span className="text-xs font-serif text-red-600 font-black italic">{entry.score} 分</span>
                </div>
                <p className="text-[11px] text-stone-500 italic leading-relaxed line-clamp-2">
                  "{entry.fortune}"
                </p>
                <div className="mt-2 text-[8px] text-stone-300 uppercase tracking-tighter">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {entries.length <= 1 && (
            <div className="h-full flex flex-col items-center justify-center text-stone-200 space-y-2 py-20">
              <Sparkles size={24} />
              <span className="text-[10px] uppercase tracking-widest font-bold">暂无吉兆</span>
            </div>
          )}
        </div>

        {/* Small Footer Branding */}
        <div className="p-4 border-t border-stone-100 flex items-center justify-center space-x-2 opacity-30">
          <Calendar size={12} />
          <span className="text-[9px] uppercase tracking-tighter font-mono text-stone-600">灵机生日系统 v1.2</span>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #00000010;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #00000020;
        }
      `}} />
    </div>
  );
}
