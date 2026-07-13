import React from 'react';
import { useApp } from './AppContext';
import { Sparkles, Calendar, Droplet, CheckCircle, ArrowRight, Heart, Brain, Clock, ShieldCheck, HelpCircle } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, history, reminders, waterLogs, toggleReminder, setView, articles } = useApp();

  const latestScan = history.length > 0 ? history[0] : null;
  const currentScore = latestScan ? latestScan.healthScore : 0;

  // Hydration summary
  const waterTarget = user?.waterTargetMl || 2000;
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayWaterLog = waterLogs.find(w => w.date === todayDateStr);
  const currentWater = todayWaterLog ? todayWaterLog.amountMl : 0;
  const waterPercentage = Math.min(Math.round((currentWater / waterTarget) * 100), 100);

  // Split reminders into morning vs night for display
  const morningReminders = reminders.filter(r => r.timeOfDay === 'morning');
  const nightReminders = reminders.filter(r => r.timeOfDay === 'night');

  return (
    <div className="space-y-8 max-w-6xl mx-auto transition-all duration-300">
      
      {/* 1. GREETING BANNERS */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 to-pink-500 dark:from-[#1D0C3C] dark:to-[#430D32] rounded-[32px] p-8 md:p-10 text-white shadow-xl shadow-purple-200/40 dark:shadow-none transition-all duration-300">
        {/* Decorative AI Mesh / Wave */}
        <div className="absolute right-[-20px] top-0 h-full w-1/3 flex items-center opacity-15 pointer-events-none select-none">
           <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
            <path fill="#FFF" d="M45.1,-77.2C58.3,-69.3,68.9,-56.9,76.5,-42.9C84.1,-28.9,88.7,-13.4,87.9,1.7C87.1,16.8,80.9,31.6,71.5,43.9C62.1,56.3,49.5,66.1,35.6,73.4C21.7,80.6,6.5,85.2,-9.5,85.4C-25.5,85.5,-42.3,81.1,-55.4,72C-68.5,62.9,-77.9,49,-83,34C-88.2,18.9,-89.1,2.8,-85.7,-12.3C-82.3,-27.4,-74.6,-41.5,-63.5,-51.7C-52.4,-61.8,-37.9,-68.1,-24,-75.6C-10,-83.1,3.4,-91.7,19.2,-90.6C35,-89.5,53.2,-78.6,45.1,-77.2Z" transform="translate(100 100)" />
          </svg>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-center relative z-10">
          <div className="md:col-span-2 space-y-4">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/25 backdrop-blur-sm text-white font-extrabold text-[10px] rounded-full uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Recent Diagnostics
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif italic mt-2 leading-tight">
              Your Skin is Radiating
            </h1>
            <p className="text-sm text-white/95 leading-relaxed max-w-xl">
              Hello, {user?.name || 'Radiant User'}! AI detects <span className="font-extrabold">{currentScore || 84}% overall health & hydration levels</span>. Your {user?.skinType || 'Combination'} skin barrier is responding optimally. Focus on consistent active serums to support cellular turnover.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => setView('analyze')}
                className="px-6 py-2.5 bg-white text-purple-700 hover:bg-purple-50 font-bold rounded-full text-xs shadow-lg transition flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Start AI Skin Scan
              </button>
              <button
                onClick={() => setView('tracker')}
                className="px-6 py-2.5 bg-white/25 hover:bg-white/30 text-white font-bold rounded-full text-xs transition"
              >
                View History Timelines
              </button>
            </div>
          </div>

          {/* Dermal score gauge */}
          <div className="p-6 bg-white/10 backdrop-blur-md rounded-[32px] border border-white/10 flex flex-col items-center justify-center text-center">
            <h3 className="text-[10px] font-bold text-white uppercase tracking-widest mb-4">Skin Health Score</h3>
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white/20"
                  strokeWidth="3.2"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-white"
                  strokeDasharray={`${currentScore || 84}, 100`}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-serif italic text-white leading-none">
                  {currentScore || 84}
                </span>
                <span className="text-[8px] text-white/80 font-bold uppercase tracking-wider mt-0.5">
                  Optimum
                </span>
              </div>
            </div>
            <p className="text-[10px] text-white/85 mt-4 leading-tight">
              {latestScan ? `${latestScan.detectedConcerns.length} Minor Concerns` : 'Your moisture barrier is healing.'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. CHRONO ROUTINES & HYDRO STATS */}
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Morning & Night Skincare checklists (2 cols) */}
        <div className="md:col-span-2 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-purple-150">Today's Chrono Routine</h3>
              <p className="text-xs text-purple-400 dark:text-purple-300/60">Tap steps to complete logs and build consistency streaks</p>
            </div>
            
            <button
              onClick={() => setView('recommendations')}
              className="text-xs font-bold text-pink-500 hover:text-pink-600 flex items-center gap-1"
            >
              Configure Routines <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            
            {/* Morning Checklist */}
            <div className="p-5 bg-white dark:bg-[#150E2A] rounded-[32px] border border-purple-50 dark:border-purple-950/30 space-y-4 shadow-sm">
              <div className="flex justify-between items-center">
                <h4 className="font-serif text-base italic text-[#2D1B4E] dark:text-purple-200">Morning Routine</h4>
                <span className="text-[9px] bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 px-2.5 py-1 rounded-full font-bold">AM Routine</span>
              </div>
              <div className="space-y-3">
                {morningReminders.length === 0 ? (
                  <p className="text-xs text-purple-400 dark:text-purple-300/40 italic">No morning tasks registered.</p>
                ) : (
                  morningReminders.map((rem, i) => {
                    const emojis = ['🧴', '💧', '☀️', '🧼', '☁️'];
                    const emoji = emojis[i % emojis.length];
                    return (
                      <button
                        key={rem.id}
                        onClick={() => toggleReminder(rem.id)}
                        className="w-full p-3 bg-purple-50/30 dark:bg-purple-950/10 rounded-2xl border border-purple-50/50 dark:border-purple-900/10 hover:border-pink-200 dark:hover:border-purple-800 text-left transition flex items-center gap-3.5 group"
                      >
                        <div className="w-10 h-10 bg-purple-50 dark:bg-purple-950/60 rounded-2xl flex items-center justify-center text-lg shadow-sm shrink-0">
                          {rem.isCompletedToday ? '✅' : emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`text-xs font-bold text-purple-900 dark:text-purple-100 block truncate ${rem.isCompletedToday ? 'line-through text-purple-400 dark:text-purple-400/40' : ''}`}>
                            {rem.title}
                          </span>
                          <span className="text-[10px] text-purple-400 dark:text-purple-400/60 block">{rem.time}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Night Checklist */}
            <div className="p-5 bg-white dark:bg-[#150E2A] rounded-[32px] border border-purple-50 dark:border-purple-950/30 space-y-4 shadow-sm">
              <div className="flex justify-between items-center">
                <h4 className="font-serif text-base italic text-[#2D1B4E] dark:text-purple-200">Night Routine</h4>
                <span className="text-[9px] bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 px-2.5 py-1 rounded-full font-bold">PM Routine</span>
              </div>
              <div className="space-y-3">
                {nightReminders.length === 0 ? (
                  <p className="text-xs text-purple-400 dark:text-purple-300/40 italic">No night tasks registered.</p>
                ) : (
                  nightReminders.map((rem, i) => {
                    const emojis = ['🧼', '🌙', '☁️', '🧴', '💧'];
                    const emoji = emojis[i % emojis.length];
                    return (
                      <button
                        key={rem.id}
                        onClick={() => toggleReminder(rem.id)}
                        className="w-full p-3 bg-purple-50/30 dark:bg-purple-950/10 rounded-2xl border border-purple-50/50 dark:border-purple-900/10 hover:border-pink-200 dark:hover:border-purple-800 text-left transition flex items-center gap-3.5 group"
                      >
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-950/60 rounded-2xl flex items-center justify-center text-lg shadow-sm shrink-0">
                          {rem.isCompletedToday ? '✅' : emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`text-xs font-bold text-purple-900 dark:text-purple-100 block truncate ${rem.isCompletedToday ? 'line-through text-purple-400 dark:text-purple-400/40' : ''}`}>
                            {rem.title}
                          </span>
                          <span className="text-[10px] text-purple-400 dark:text-purple-400/60 block">{rem.time}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Hydration & wellness logs card (1 col) */}
        <div className="bg-white dark:bg-[#120B24] border border-purple-50 dark:border-purple-950/40 rounded-[32px] p-8 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-[#2D1B4E] dark:text-purple-200 uppercase tracking-widest">Hydration</h3>
              <span className="text-xs font-bold text-blue-500">{(currentWater / 1000).toFixed(1)}L / {(waterTarget / 1000).toFixed(1)}L</span>
            </div>

            <div className="flex space-x-3 items-center">
              <div className="flex-1 h-24 bg-blue-50/60 dark:bg-blue-950/20 rounded-[20px] relative overflow-hidden border border-blue-100/30">
                <div 
                  style={{ height: `${waterPercentage}%` }}
                  className="absolute bottom-0 w-full bg-blue-400 dark:bg-blue-600 transition-all duration-700 ease-out"
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-blue-900 dark:text-blue-150 relative z-10">
                  {waterPercentage}%
                </div>
              </div>
            </div>
            
            <p className="text-[10px] text-blue-500 text-center font-semibold italic">
              {waterPercentage >= 100 ? 'Splendid! You met your hydration goal!' : `${Math.max(0, waterTarget - currentWater)} ml more to reach your goal!`}
            </p>
          </div>

          <button
            onClick={() => setView('tracker')}
            className="w-full py-3 bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-2xl transition border border-blue-100/40 dark:border-blue-900/30"
          >
            Log Water Intake
          </button>
        </div>

      </div>

      {/* 3. FEATURED CLINICAL ARTICLES */}
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-purple-150">Dermal Health Library</h3>
            <p className="text-xs text-purple-400 dark:text-purple-300/60">Dermatologist approved active guides and lifestyle checklists</p>
          </div>
          <button
            onClick={() => setView('articles')}
            className="text-xs font-bold text-pink-500 hover:text-pink-600 flex items-center gap-1"
          >
            Explore Library <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {articles.slice(0, 3).map(art => (
            <div 
              key={art.id} 
              onClick={() => setView('articles')}
              className="bg-white dark:bg-[#120B24] border border-purple-50 dark:border-purple-950/40 rounded-[24px] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between group"
            >
              <div className="h-40 overflow-hidden bg-slate-50 relative">
                <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" referrerPolicy="no-referrer" />
                <span className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-purple-600 dark:text-purple-300 uppercase border border-purple-100 dark:border-purple-900">
                  {art.category}
                </span>
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[9px] text-purple-400 block">{art.date}</span>
                <h4 className="font-extrabold text-xs text-purple-900 dark:text-purple-100 group-hover:text-pink-500 transition line-clamp-1">{art.title}</h4>
                <p className="text-[10px] text-purple-500 dark:text-purple-300/60 leading-relaxed line-clamp-2">
                  {art.excerpt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
