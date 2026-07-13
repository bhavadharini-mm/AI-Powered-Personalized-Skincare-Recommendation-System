import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, SkinAnalysis, Product, Reminder, WaterLog, Article } from '../types';

interface AppContextType {
  user: User | null;
  token: string | null;
  activeView: 'landing' | 'dashboard' | 'analyze' | 'recommendations' | 'tracker' | 'chat' | 'admin' | 'profile' | 'articles';
  theme: 'light' | 'dark';
  history: SkinAnalysis[];
  products: Product[];
  articles: Article[];
  reminders: Reminder[];
  waterLogs: WaterLog[];
  loading: boolean;
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setView: (view: 'landing' | 'dashboard' | 'analyze' | 'recommendations' | 'tracker' | 'chat' | 'admin' | 'profile' | 'articles') => void;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
  loadUserData: () => Promise<void>;
  toggleReminder: (reminderId: string) => Promise<void>;
  logWater: (amountMl: number) => Promise<void>;
  addAnalysis: (analysis: SkinAnalysis) => void;
  triggerRefresh: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('dermacare_token'));
  const [activeView, setViewState] = useState<'landing' | 'dashboard' | 'analyze' | 'recommendations' | 'tracker' | 'chat' | 'admin' | 'profile' | 'articles'>('landing');
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [history, setHistory] = useState<SkinAnalysis[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Apply Tailwind theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Load static catalogs (products, articles) on boot
  useEffect(() => {
    fetchProductsAndArticles();
  }, [refreshTrigger]);

  // Load user data when authenticated or token changes
  useEffect(() => {
    if (token) {
      setLoading(true);
      fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Session expired');
        })
        .then((userData: User) => {
          setUser(userData);
          setViewState('dashboard'); // Auto-route to dashboard on valid session
          loadUserData(token);
        })
        .catch(err => {
          console.error(err);
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setUser(null);
      setViewState('landing');
    }
  }, [token, refreshTrigger]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => prev?.message === message ? null : prev);
    }, 4000);
  };

  const hideToast = () => setToast(null);

  const setView = (view: 'landing' | 'dashboard' | 'analyze' | 'recommendations' | 'tracker' | 'chat' | 'admin' | 'profile' | 'articles') => {
    if (!user && view !== 'landing' && view !== 'articles') {
      showToast('Please sign in to access this feature.', 'info');
      setViewState('landing');
      return;
    }
    setViewState(view);
  };

  const setTheme = (t: 'light' | 'dark') => {
    setThemeState(t);
  };

  const login = (newToken: string, loggedUser: User) => {
    localStorage.setItem('dermacare_token', newToken);
    setUser(loggedUser);
    setToken(newToken);
    showToast(`Welcome back, ${loggedUser.name}!`, 'success');
  };

  const logout = () => {
    localStorage.removeItem('dermacare_token');
    setToken(null);
    setUser(null);
    setHistory([]);
    setReminders([]);
    setWaterLogs([]);
    setViewState('landing');
    showToast('Signed out successfully.', 'info');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const triggerRefresh = () => {
    setRefreshTrigger(p => p + 1);
  };

  const fetchProductsAndArticles = async () => {
    try {
      const [prodRes, artRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/articles')
      ]);
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }
      if (artRes.ok) {
        const artData = await artRes.json();
        setArticles(artData);
      }
    } catch (e) {
      console.error('Failed to load products/articles', e);
    }
  };

  const loadUserData = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const headers = { 'Authorization': `Bearer ${activeToken}` };
      const [historyRes, remindersRes, waterRes] = await Promise.all([
        fetch('/api/skin/history', { headers }),
        fetch('/api/reminders', { headers }),
        fetch('/api/water/history', { headers })
      ]);

      if (historyRes.ok) setHistory(await historyRes.json());
      if (remindersRes.ok) setReminders(await remindersRes.json());
      if (waterRes.ok) setWaterLogs(await waterRes.json());
    } catch (e) {
      console.error('Failed to fetch user-specific records', e);
    }
  };

  const toggleReminder = async (reminderId: string) => {
    if (!token) return;
    try {
      const res = await fetch('/api/reminders/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ reminderId })
      });
      if (res.ok) {
        const updated = await res.json();
        setReminders(prev => prev.map(r => r.id === reminderId ? updated : r));
        showToast(updated.isCompletedToday ? 'Task completed! Keep it up!' : 'Task incomplete.', 'success');
      }
    } catch (e) {
      console.error(e);
      showToast('Could not complete task tracker update.', 'error');
    }
  };

  const logWater = async (amountMl: number) => {
    if (!token) return;
    try {
      const res = await fetch('/api/water/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amountMl })
      });
      if (res.ok) {
        const logged = await res.json();
        // Update local water log list
        const todayStr = new Date().toISOString().split('T')[0];
        setWaterLogs(prev => {
          const index = prev.findIndex(w => w.date === todayStr);
          if (index !== -1) {
            return prev.map((w, idx) => idx === index ? { ...w, amountMl: w.amountMl + amountMl } : w);
          } else {
            return [...prev, logged];
          }
        });
        showToast(`Logged +${amountMl}ml of pure hydration!`, 'success');
      }
    } catch (e) {
      console.error(e);
      showToast('Failed to log water intake.', 'error');
    }
  };

  const addAnalysis = (analysis: SkinAnalysis) => {
    setHistory(prev => [analysis, ...prev]);
    // Set skinType automatically if updated
    if (analysis.detectedConcerns.length > 0) {
      const primaryConcern = analysis.detectedConcerns[0].name.replace(' Skin', '');
      if (user) {
        setUser({ ...user, skinType: primaryConcern });
      }
    }
  };

  return (
    <AppContext.Provider value={{
      user, token, activeView, theme, history, products, articles, reminders, waterLogs, loading, toast,
      showToast, hideToast, setTheme, setView, login, logout, updateUser, loadUserData, toggleReminder, logWater, addAnalysis, triggerRefresh
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};
