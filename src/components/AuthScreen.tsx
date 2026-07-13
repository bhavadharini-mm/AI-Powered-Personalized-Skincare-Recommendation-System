import React, { useState } from 'react';
import { useApp } from './AppContext';
import { Key, Mail, User, ShieldCheck, ArrowRight, RefreshCw, X } from 'lucide-react';

interface AuthScreenProps {
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onClose, initialMode = 'login' }) => {
  const { login, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Simulated email verification states
  const [verificationCode, setVerificationCode] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      login(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      setError('Please fill in all registration fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      // Auto register login
      login(data.token, data.user);
      
      // Pivot to verification code simulation
      setMode('verify');
      showToast('Account registered! A verification code has been dispatched.', 'info');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your email address.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error);
      }
      showToast(data.message, 'success');
      setMode('login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) {
      setError('Please enter the 6-digit confirmation code.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('dermacare_token');
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code: verificationCode })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error);
      }
      showToast(data.message, 'success');
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E071E]/60 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden bg-white dark:bg-[#120B24] border border-purple-100 dark:border-purple-950/45 rounded-[32px] shadow-sm p-8 transition-colors duration-300">
        
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-pink-100/30 dark:bg-pink-950/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-purple-100/30 dark:bg-purple-950/10 rounded-full blur-3xl -z-10" />

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-serif italic text-[#2D1B4E] dark:text-white">
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Begin Skincare Journey'}
              {mode === 'forgot' && 'Reset Password'}
              {mode === 'verify' && 'Verify Account'}
            </h2>
            <p className="text-xs text-purple-400 dark:text-purple-300/60 mt-1">
              {mode === 'login' && 'Unlock AI clinical skincare scan'}
              {mode === 'register' && 'Create your diagnostic profile'}
              {mode === 'forgot' && 'Enter email to recover access'}
              {mode === 'verify' && 'Confirm your email coordinates'}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-purple-400 hover:text-purple-600 dark:hover:text-purple-300 rounded-full hover:bg-[#FAF9FF] dark:hover:bg-[#0E071E] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Overlay */}
        {error && (
          <div className="p-3 mb-4 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/15">
            {error}
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest">Password</label>
                <button 
                  type="button" 
                  onClick={() => { setMode('forgot'); setError(''); }} 
                  className="text-xs font-bold text-pink-500 hover:text-pink-600 dark:text-pink-400"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Key className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-sm transition duration-300 text-xs uppercase tracking-wider cursor-pointer"
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>

            <p className="text-center text-xs text-purple-400 dark:text-purple-300/60 mt-4">
              Don't have an account?{' '}
              <button 
                type="button" 
                onClick={() => { setMode('register'); setError(''); }} 
                className="font-bold text-pink-500 hover:text-pink-600"
              >
                Register
              </button>
            </p>
          </form>
        )}

        {/* Register Form */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5">Secure Password</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-sm transition duration-300 text-xs uppercase tracking-wider cursor-pointer"
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <>Sign Up <ArrowRight className="w-4 h-4" /></>}
            </button>

            <p className="text-center text-xs text-purple-400 dark:text-purple-300/60 mt-4">
              Already have an account?{' '}
              <button 
                type="button" 
                onClick={() => { setMode('login'); setError(''); }} 
                className="font-bold text-pink-500 hover:text-pink-600"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {/* Forgot Password Form */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5">Registered Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-5 h-5 text-purple-300 dark:text-purple-700" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-sm transition duration-300 text-xs uppercase tracking-wider cursor-pointer"
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Send Recovery Email'}
            </button>

            <p className="text-center text-xs text-purple-400 dark:text-purple-300/60 mt-4">
              Remembered your password?{' '}
              <button 
                type="button" 
                onClick={() => { setMode('login'); setError(''); }} 
                className="font-bold text-pink-500 hover:text-pink-600"
              >
                Back to Login
              </button>
            </p>
          </form>
        )}

        {/* Verify Email Code (Simulated) */}
        {mode === 'verify' && (
          <form onSubmit={handleVerify} className="space-y-4">
            <div className="flex flex-col items-center text-center mb-2">
              <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 flex items-center justify-center mb-2 border border-purple-100 dark:border-purple-900/40">
                <ShieldCheck className="w-6 h-6 text-pink-500" />
              </div>
              <p className="text-xs text-purple-400 dark:text-purple-300/70">
                To complete your profile, enter the verification code sent to <strong className="text-purple-900 dark:text-purple-100">{email || 'your email'}</strong> (use code <strong className="text-pink-500">777520</strong>)
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-purple-400 dark:text-purple-300 uppercase tracking-widest mb-1.5 text-center">Verification Code</label>
              <input
                type="text"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="777520"
                className="w-full text-center tracking-[0.5em] font-mono font-bold text-xl py-2.5 rounded-xl border border-purple-100 dark:border-purple-900/40 bg-[#FAF9FF] dark:bg-[#0E071E] text-[#2D1B4E] dark:text-purple-100 focus:outline-none focus:border-pink-300 transition"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-sm transition duration-300 text-xs uppercase tracking-wider cursor-pointer"
            >
              {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Verify Code & Activate'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
