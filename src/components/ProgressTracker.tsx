import React, { useState } from 'react';
import { useApp } from './AppContext';
import { SkinAnalysis } from '../types';
import { Calendar, TrendingUp, TrendingDown, Image, Sparkles, Scale, Info, ArrowRight } from 'lucide-react';

export const ProgressTracker: React.FC = () => {
  const { history, waterLogs } = useApp();
  const [beforeScanId, setBeforeScanId] = useState<string>('');
  const [afterScanId, setAfterScanId] = useState<string>('');

  // Auto-select defaults for before/after if we have scans
  React.useEffect(() => {
    if (history.length >= 2) {
      setBeforeScanId(history[history.length - 1].id); // Oldest
      setAfterScanId(history[0].id); // Newest
    } else if (history.length === 1) {
      setBeforeScanId(history[0].id);
      setAfterScanId(history[0].id);
    }
  }, [history]);

  if (history.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto p-12 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-center shadow-md space-y-4">
        <div className="w-16 h-16 rounded-full bg-pink-50 dark:bg-pink-950/20 text-pink-500 flex items-center justify-center mx-auto">
          <Calendar className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold">No Scanning History Yet</h3>
        <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
          Perform your very first AI facial scan in the "AI Skin Analyzer" section to activate medical-grade progress charts, timelines, and comparisons.
        </p>
      </div>
    );
  }

  // Calculate improvement
  const latestScan = history[0];
  const oldestScan = history[history.length - 1];
  const weeklyImprovement = history.length >= 2 
    ? latestScan.healthScore - history[Math.min(1, history.length - 1)].healthScore 
    : 0;
  const overallImprovement = latestScan.healthScore - oldestScan.healthScore;

  // Selected scans for Before/After comparison
  const beforeScan = history.find(s => s.id === beforeScanId);
  const afterScan = history.find(s => s.id === afterScanId);

  // Parse last 7 days of water logs for SVG charting
  const last7DaysWater = [...waterLogs]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7);

  // Parse last 5 scans for SVG health trend
  const healthTrendScans = [...history]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-5);

  // SVG Chart Dimensions
  const chartWidth = 500;
  const chartHeight = 160;
  const padding = 25;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* 1. TOP STATS OVERVIEW */}
      <div className="grid sm:grid-cols-3 gap-6">
        
        <div className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-pink-100 dark:bg-pink-950/30 text-pink-500 flex items-center justify-center font-serif italic text-xl border border-pink-200/30">
            {latestScan.healthScore}
          </div>
          <div>
            <h4 className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Latest Score</h4>
            <p className="text-sm font-semibold text-[#2D1B4E] dark:text-purple-100 mt-0.5">Dermal Health Index</p>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-950/30 text-green-600 flex items-center justify-center border border-green-200/30">
            {weeklyImprovement >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Weekly Improvement</h4>
            <p className="text-sm font-semibold text-[#2D1B4E] dark:text-purple-100 mt-0.5">
              {weeklyImprovement >= 0 ? `+${weeklyImprovement}` : weeklyImprovement} Points
            </p>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-950/30 text-purple-600 flex items-center justify-center border border-purple-200/30">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Overall Improvement</h4>
            <p className="text-sm font-semibold text-[#2D1B4E] dark:text-purple-100 mt-0.5">
              {overallImprovement >= 0 ? `+${overallImprovement}` : overallImprovement} Points total
            </p>
          </div>
        </div>

      </div>

      {/* 2. PROGRESS CHARTS (HEALTH SCORE & WATER INTAKE TIMELINE) */}
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Health Score SVG Trend Chart */}
        <div className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100">Skin Health Index Trend</h3>
            <span className="text-[10px] font-bold text-pink-500 bg-[#FAF9FF] dark:bg-purple-950/40 px-2.5 py-1 rounded-full border border-purple-100/40 dark:border-purple-900/10">Last 5 Scans</span>
          </div>

          <div className="w-full overflow-x-auto">
            {healthTrendScans.length < 2 ? (
              <div className="h-40 flex items-center justify-center text-xs text-slate-400">
                A minimum of 2 scans is required to compile a line graph.
              </div>
            ) : (
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto">
                {/* Defs for gradients */}
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity="0.2"/>
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>

                {/* Y-axis helper lines */}
                {[0, 1, 2].map((i) => {
                  const y = padding + (i * (chartHeight - 2 * padding)) / 2;
                  const scoreLabel = 100 - i * 25;
                  return (
                    <g key={i}>
                      <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#f1f5f9" className="dark:stroke-slate-800/40" strokeWidth="1" />
                      <text x={padding - 5} y={y + 4} textAnchor="end" fontSize="9" fill="#94a3b8">{scoreLabel}</text>
                    </g>
                  );
                })}

                {/* Draw SVG Line & Area */}
                {(() => {
                  const points = healthTrendScans.map((scan, index) => {
                    const x = padding + (index * (chartWidth - 2 * padding)) / (healthTrendScans.length - 1);
                    // Map score (50-100) to height coordinates
                    const normalizedScore = (scan.healthScore - 50) / 50; // fraction of top 50
                    const y = chartHeight - padding - normalizedScore * (chartHeight - 2 * padding);
                    return { x, y, score: scan.healthScore, date: new Date(scan.date).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) };
                  });

                  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

                  return (
                    <g>
                      {/* Gradient Fill under line */}
                      <path d={areaPath} fill="url(#scoreGrad)" />
                      
                      {/* Main line */}
                      <path d={linePath} fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                      {/* Markers */}
                      {points.map((p, i) => (
                        <g key={i}>
                          <circle cx={p.x} cy={p.y} r="5" fill="#ec4899" stroke="#ffffff" strokeWidth="2" className="dark:stroke-slate-900" />
                          <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#ec4899">{p.score}</text>
                          <text x={p.x} y={chartHeight - 5} textAnchor="middle" fontSize="8" fill="#94a3b8">{p.date}</text>
                        </g>
                      ))}
                    </g>
                  );
                })()}
              </svg>
            )}
          </div>
        </div>

        {/* Daily Hydration SVG Bar Chart */}
        <div className="p-6 bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif italic text-base text-[#2D1B4E] dark:text-purple-100">7-Day Hydration Logs</h3>
            <span className="text-[10px] font-bold text-blue-500 bg-[#FAF9FF] dark:bg-purple-950/40 px-2.5 py-1 rounded-full">Last 7 Days</span>
          </div>

          <div className="w-full overflow-x-auto">
            {last7DaysWater.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-xs text-slate-400">
                Log your water intake inside the 'Water Tracker' to populate daily logs.
              </div>
            ) : (
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto">
                {/* Y-axis helpers */}
                {[0, 1, 2].map((i) => {
                  const y = padding + (i * (chartHeight - 2 * padding)) / 2;
                  const waterLabel = 3000 - i * 1500;
                  return (
                    <g key={i}>
                      <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#f1f5f9" className="dark:stroke-slate-800/40" strokeWidth="1" />
                      <text x={padding - 5} y={y + 4} textAnchor="end" fontSize="9" fill="#94a3b8">{waterLabel}ml</text>
                    </g>
                  );
                })}

                {/* Draw SVG Bars */}
                {last7DaysWater.map((log, index) => {
                  const barWidth = 24;
                  const x = padding + (index * (chartWidth - 2 * padding)) / (last7DaysWater.length - 1) - barWidth / 2;
                  const maxVal = 3000;
                  const scale = (chartHeight - 2 * padding) / maxVal;
                  const barHeight = Math.min(log.amountMl * scale, chartHeight - 2 * padding);
                  const y = chartHeight - padding - barHeight;
                  const dayLabel = new Date(log.date).toLocaleDateString(undefined, {weekday: 'short'});

                  return (
                    <g key={log.id}>
                      {/* Bar background */}
                      <rect x={x} y={padding} width={barWidth} height={chartHeight - 2 * padding} rx="4" fill="#f1f5f9" className="dark:fill-slate-800/20" />
                      
                      {/* Active bar */}
                      <rect x={x} y={y} width={barWidth} height={Math.max(barHeight, 2)} rx="4" fill="#3b82f6" />
                      
                      {/* Value and label */}
                      <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#3b82f6">{log.amountMl}ml</text>
                      <text x={x + barWidth / 2} y={chartHeight - 5} textAnchor="middle" fontSize="8" fill="#94a3b8">{dayLabel}</text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>

      </div>

      {/* 3. BEFORE VS AFTER COMPARATOR */}
      <div className="bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] p-8 shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-xl font-serif italic text-[#2D1B4E] dark:text-white">Dermal Scanner Comparator</h3>
            <p className="text-xs text-purple-400 dark:text-purple-300/60 mt-1">Select any two previous facial scans to evaluate healing and recovery rates side-by-side</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div>
              <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1">Before Scan</label>
              <select
                value={beforeScanId}
                onChange={(e) => setBeforeScanId(e.target.value)}
                className="px-3.5 py-1.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#120B24] text-xs text-purple-900 dark:text-purple-200 focus:outline-none"
              >
                {history.map(s => (
                  <option key={s.id} value={s.id}>{new Date(s.date).toLocaleDateString()} (Score: {s.healthScore})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1">After Scan</label>
              <select
                value={afterScanId}
                onChange={(e) => setAfterScanId(e.target.value)}
                className="px-3.5 py-1.5 rounded-xl border border-purple-100 dark:border-purple-900 bg-[#FAF9FF] dark:bg-[#120B24] text-xs text-purple-900 dark:text-purple-200 focus:outline-none"
              >
                {history.map(s => (
                  <option key={s.id} value={s.id}>{new Date(s.date).toLocaleDateString()} (Score: {s.healthScore})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {beforeScan && afterScan ? (
          <div className="grid md:grid-cols-2 gap-8 pt-2">
            
            {/* Before Card */}
            <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E]/40 rounded-[32px] border border-purple-100/55 dark:border-purple-950/45 space-y-4">
              <div className="flex justify-between items-center border-b border-purple-100/40 dark:border-purple-950 pb-3">
                <span className="text-xs font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Baseline Profile</span>
                <span className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(beforeScan.date).toLocaleDateString()}
                </span>
              </div>
              <div className="relative rounded-2xl overflow-hidden h-44 border border-purple-100/40 dark:border-purple-900">
                <img src={beforeScan.imageUrl} alt="Before Dermal" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute top-3 right-3 bg-red-500 text-white font-serif italic text-sm px-2.5 py-1 rounded-full shadow">
                  {beforeScan.healthScore}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block">Observed Concerns</span>
                <div className="flex flex-wrap gap-1.5">
                  {beforeScan.detectedConcerns.map((c, i) => (
                    <span key={i} className="px-2.5 py-1 bg-red-50 dark:bg-red-950/25 text-[10px] rounded-full text-red-600 dark:text-red-400 font-bold border border-red-100/30">
                      {c.name} ({c.confidence}%) - {c.severity}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* After Card */}
            <div className="p-6 bg-[#FAF9FF] dark:bg-[#0E071E]/40 rounded-[32px] border border-purple-100/55 dark:border-purple-950/45 space-y-4">
              <div className="flex justify-between items-center border-b border-purple-100/40 dark:border-purple-950 pb-3">
                <span className="text-xs font-bold text-pink-500 uppercase flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Improved Profile</span>
                <span className="text-xs font-bold text-[#2D1B4E] dark:text-purple-100 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(afterScan.date).toLocaleDateString()}
                </span>
              </div>
              <div className="relative rounded-2xl overflow-hidden h-44 border border-purple-100/40 dark:border-purple-900">
                <img src={afterScan.imageUrl} alt="After Dermal" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <div className="absolute top-3 right-3 bg-green-500 text-white font-serif italic text-sm px-2.5 py-1 rounded-full shadow">
                  {afterScan.healthScore}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest block">Observed Concerns</span>
                <div className="flex flex-wrap gap-1.5">
                  {afterScan.detectedConcerns.map((c, i) => {
                    const isImproved = !beforeScan.detectedConcerns.some(bc => bc.name === c.name && bc.severity === c.severity);
                    return (
                      <span key={i} className={`px-2.5 py-1 text-[10px] rounded-full font-bold ${isImproved ? 'bg-green-50 dark:bg-green-950/25 text-green-600 dark:text-green-400 border border-green-100/30' : 'bg-purple-50 dark:bg-purple-950/40 text-[#2D1B4E] dark:text-purple-300 border border-purple-100/20'}`}>
                        {c.name} ({c.confidence}%) - {c.severity} {isImproved && '✨'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="h-44 bg-[#FAF9FF] dark:bg-[#0E071E] rounded-[32px] border border-dashed border-purple-200 dark:border-purple-900 flex items-center justify-center text-xs text-purple-400">
            Please select valid Before and After scanning dates.
          </div>
        )}

      </div>

    </div>
  );
};
