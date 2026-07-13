import React, { useState } from 'react';
import { AppProvider, useApp } from './components/AppContext';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { SkinAnalyzer } from './components/SkinAnalyzer';
import { Recommendations } from './components/Recommendations';
import { ProgressTracker } from './components/ProgressTracker';
import { WaterTracker } from './components/WaterTracker';
import { ChatAssistant } from './components/ChatAssistant';
import { Articles } from './components/Articles';
import { AdminPanel } from './components/AdminPanel';

import { 
  Sparkles, Sun, Moon, LogOut, User, Menu, X, 
  LayoutDashboard, ScanFace, TrendingUp, Droplet, 
  MessageCircle, BookOpen, Settings, Info, CheckCircle2, AlertTriangle, RefreshCw
} from 'lucide-react';

function AppContent() {
  const { 
    user, activeView, setView, theme, setTheme, logout, toast, hideToast, loading 
  } = useApp();

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const navItems = [
    { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, authRequired: true },
    { view: 'analyze', label: 'AI Skin Analyzer', icon: ScanFace, authRequired: true },
    { view: 'recommendations', label: 'Routines', icon: Sparkles, authRequired: true },
    { view: 'tracker', label: 'Progress & Water', icon: TrendingUp, authRequired: true },
    { view: 'chat', label: 'AI Chatbot', icon: MessageCircle, authRequired: true },
    { view: 'articles', label: 'Skin Library', icon: BookOpen, authRequired: false },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* 1. TOP RESPONSIVE HEADER */}
      <header className="sticky top-0 z-40 w-full bg-white/60 dark:bg-[#0E071E]/60 backdrop-blur-md border-b border-purple-100 dark:border-purple-950 transition">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            
            {/* Logo */}
            <div 
              onClick={() => setView('landing')} 
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-400"></div>
              <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-700 to-pink-500 font-serif italic">
                Bhavadharini AI
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                if (item.authRequired && !user) return null;
                const isActive = activeView === item.view;
                const Icon = item.icon;
                return (
                  <button
                    key={item.view}
                    onClick={() => { setView(item.view as any); }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${isActive ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300' : 'text-purple-900/70 dark:text-purple-350/70 hover:bg-purple-50/55 dark:hover:bg-purple-950/30 hover:text-purple-900'}`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}

              {/* Admin Panel Link */}
              {user?.role === 'admin' && (
                <button
                  onClick={() => setView('admin')}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${activeView === 'admin' ? 'bg-purple-600 text-white' : 'text-purple-500 hover:bg-purple-50/50'}`}
                >
                  <Settings className="w-4 h-4" />
                  Admin
                </button>
              )}
            </nav>

            {/* Profile / Controls */}
            <div className="hidden md:flex items-center gap-3">
              
              {/* Theme Switcher */}
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 rounded-xl border border-purple-100 dark:border-purple-900/30 text-purple-900/70 dark:text-purple-350 hover:text-purple-900 dark:hover:text-purple-200 hover:bg-white dark:hover:bg-purple-950/35 transition"
                aria-label="Toggle Theme"
              >
                {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
              </button>

              {user ? (
                <div className="flex items-center gap-3 pl-2 border-l border-purple-100 dark:border-purple-900/30">
                  <div className="w-10 h-10 rounded-full border-2 border-pink-200 dark:border-pink-800 p-0.5">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`} 
                      alt="User Profile" 
                      className="w-full h-full rounded-full bg-pink-50" 
                      referrerPolicy="no-referrer" 
                    />
                  </div>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-xs font-bold text-purple-900 dark:text-purple-200">{user.name}</span>
                    <span className="text-[10px] text-pink-500 font-semibold uppercase tracking-wider">Premium Member</span>
                  </div>
                  <button
                    onClick={logout}
                    className="p-2 text-purple-400 hover:text-red-500 rounded-xl transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-4.5 h-4.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => openAuth('login')}
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full text-xs shadow-md shadow-purple-200/50 transition"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 text-slate-500 hover:text-slate-700"
              >
                {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-500 hover:text-slate-700 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-purple-100 dark:border-purple-900 bg-white dark:bg-[#0E071E] px-4 py-4 space-y-2">
            {navItems.map(item => {
              if (item.authRequired && !user) return null;
              const isActive = activeView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  onClick={() => { setView(item.view as any); setMobileMenuOpen(false); }}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold transition flex items-center gap-2 ${isActive ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300' : 'text-purple-900/60 dark:text-purple-350/60 hover:bg-purple-50/50 dark:hover:bg-purple-950/20'}`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}

            {user?.role === 'admin' && (
              <button
                onClick={() => { setView('admin'); setMobileMenuOpen(false); }}
                className="w-full px-4 py-3 rounded-xl text-xs font-bold text-purple-600 transition flex items-center gap-2 hover:bg-purple-50 dark:hover:bg-[#150D2B]"
              >
                <Settings className="w-4 h-4" />
                Admin Panel
              </button>
            )}

            <div className="pt-4 border-t border-purple-100 dark:border-purple-900 flex items-center justify-between">
              {user ? (
                <div className="flex items-center gap-3 w-full justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 text-white font-bold flex items-center justify-center text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-bold text-purple-900 dark:text-purple-200">{user.name}</span>
                  </div>
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition flex items-center gap-1.5 text-xs font-bold"
                  >
                    <LogOut className="w-4.5 h-4.5" /> Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { openAuth('login'); setMobileMenuOpen(false); }}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold rounded-xl text-xs text-center"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. MAIN ACTIVE VIEW RENDERER */}
      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        
        {loading && activeView !== 'landing' && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-xs text-slate-400">
            <RefreshCw className="w-9 h-9 text-pink-500 animate-spin" />
            <span>Synchronizing dermal health indices...</span>
          </div>
        )}

        {(!loading || activeView === 'landing') && (
          <div className="animate-fade-in">
            {activeView === 'landing' && <LandingPage onOpenAuth={openAuth} />}
            {activeView === 'dashboard' && <Dashboard />}
            {activeView === 'analyze' && <SkinAnalyzer />}
            {activeView === 'recommendations' && <Recommendations />}
            {activeView === 'tracker' && (
              <div className="space-y-12">
                <WaterTracker />
                <ProgressTracker />
              </div>
            )}
            {activeView === 'chat' && <ChatAssistant />}
            {activeView === 'articles' && <Articles />}
            {activeView === 'admin' && <AdminPanel />}
          </div>
        )}

      </main>

      {/* 3. AUTH SPLIT MODAL CONTAINER */}
      {authOpen && (
        <AuthScreen 
          initialMode={authMode} 
          onClose={() => setAuthOpen(false)} 
        />
      )}

      {/* 4. CLINICAL TOAST NOTIFIER */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`px-4.5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 border text-xs font-semibold backdrop-blur-md ${toast.type === 'success' ? 'bg-green-500/90 border-green-400 text-white' : toast.type === 'error' ? 'bg-red-500/90 border-red-400 text-white' : 'bg-slate-900/95 border-slate-800 text-white'}`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
            <span>{toast.message}</span>
            <button 
              onClick={hideToast}
              className="ml-2.5 p-0.5 text-white hover:opacity-80 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
