import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Droplet, Plus, RefreshCw } from 'lucide-react';

export const WaterTracker: React.FC = () => {
  const { user, waterLogs, logWater, showToast } = useApp();
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const target = user?.waterTargetMl || 2000;
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayLog = waterLogs.find(w => w.date === todayDateStr);
  const currentIntake = todayLog ? todayLog.amountMl : 0;
  const percentage = Math.min(Math.round((currentIntake / target) * 100), 100);

  const handleLog = async (amount: number) => {
    setLoading(true);
    try {
      await logWater(amount);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid amount of water in ml.', 'error');
      return;
    }
    setLoading(true);
    try {
      await logWater(amount);
      setCustomAmount('');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white dark:bg-[#120B24] rounded-[32px] border border-purple-100 dark:border-purple-950/45 shadow-sm p-8 relative overflow-hidden transition-all duration-300">
      
      {/* Wave Background Overlay */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-purple-50/50 dark:bg-purple-950/10 rounded-full blur-3xl -z-10" />

      <div className="flex items-center gap-3.5 mb-6">
        <div className="w-11 h-11 rounded-full bg-purple-50 dark:bg-purple-950/40 text-pink-500 flex items-center justify-center border border-purple-100 dark:border-purple-900/20">
          <Droplet className="w-5 h-5 fill-current" />
        </div>
        <div>
          <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-white">Daily Hydration</h3>
          <p className="text-xs text-purple-400 dark:text-purple-300/60">Keep skin hydrated from the inside out</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center">
        
        {/* Dynamic Hydration Wave Cylinder */}
        <div className="flex flex-col items-center">
          <div className="relative w-40 h-40 rounded-full border-4 border-purple-100 dark:border-purple-950/40 flex items-center justify-center overflow-hidden bg-[#FAF9FF] dark:bg-[#0E071E]/40">
            
            {/* Water Wave Fill */}
            <div 
              style={{ height: `${percentage}%` }}
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-purple-600 to-pink-500 opacity-80 transition-all duration-1000 ease-out flex items-center justify-center"
            >
              {/* Sine Wave CSS Animation */}
              <div className="absolute -top-3 left-0 right-0 h-4 bg-pink-400 opacity-60 rounded-[50%] animate-pulse" />
            </div>

            {/* Central Percentage */}
            <div className="z-10 text-center">
              <span className="text-3xl font-serif italic text-[#2D1B4E] dark:text-white">
                {percentage}%
              </span>
              <p className="text-[10px] font-bold text-purple-400 dark:text-purple-300/60 uppercase tracking-widest mt-0.5">
                {currentIntake} / {target} ml
              </p>
            </div>
          </div>
          
          <span className="text-xs font-semibold text-purple-400 dark:text-purple-300/60 mt-4">
            {percentage === 100 ? '🎉 Hydration Target Met!' : `Needs ${(target - currentIntake) > 0 ? target - currentIntake : 0} ml more today`}
          </span>
        </div>

        {/* Action Controls */}
        <div className="space-y-6">
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Quick Hydration Log</span>
            <div className="grid grid-cols-3 gap-2">
              
              <button
                onClick={() => handleLog(250)}
                disabled={loading}
                className="py-3 px-1 rounded-2xl bg-purple-50 hover:bg-purple-100/60 dark:bg-purple-950/20 dark:hover:bg-purple-950/40 border border-purple-100/60 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 font-bold text-xs flex flex-col items-center gap-1 transition cursor-pointer"
              >
                <span>+250ml</span>
                <span className="text-[9px] font-medium opacity-80">Cup</span>
              </button>

              <button
                onClick={() => handleLog(500)}
                disabled={loading}
                className="py-3 px-1 rounded-2xl bg-purple-50 hover:bg-purple-100/60 dark:bg-purple-950/20 dark:hover:bg-purple-950/40 border border-purple-100/60 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 font-bold text-xs flex flex-col items-center gap-1 transition cursor-pointer"
              >
                <span>+500ml</span>
                <span className="text-[9px] font-medium opacity-80">Bottle</span>
              </button>

              <button
                onClick={() => handleLog(1000)}
                disabled={loading}
                className="py-3 px-1 rounded-2xl bg-purple-50 hover:bg-purple-100/60 dark:bg-purple-950/20 dark:hover:bg-purple-950/40 border border-purple-100/60 dark:border-purple-900/30 text-purple-600 dark:text-purple-400 font-bold text-xs flex flex-col items-center gap-1 transition cursor-pointer"
              >
                <span>+1.0 L</span>
                <span className="text-[9px] font-medium opacity-80">Pitcher</span>
              </button>

            </div>
          </div>

          <form onSubmit={handleCustomLog} className="space-y-2">
            <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Log Custom Coordinates</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="e.g. 350"
                className="flex-1 px-3.5 py-2 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 text-sm focus:outline-none focus:border-pink-300 transition"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full text-xs flex items-center justify-center gap-1 transition cursor-pointer"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />} Log
              </button>
            </div>
          </form>

        </div>

      </div>

    </div>
  );
};
