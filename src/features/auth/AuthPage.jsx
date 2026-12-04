import React, { useState } from 'react';
import { GraduationCap, Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLogin = mode === 'login';

  const toggleMode = () => {
    setMode(prev => (prev === 'login' ? 'signup' : 'login'));
    setError('');
    setInfoMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!isLogin && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setIsSubmitting(true);

    if (isSupabaseConfigured && supabase) {
      try {
        if (isLogin) {
          const { data, error: signInError } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password
          });
          if (signInError) throw signInError;
          const user = data.user;
          onAuthSuccess({
            id: user?.id,
            name: user?.user_metadata?.full_name || trimmedEmail.split('@')[0],
            email: user?.email || trimmedEmail,
            provider: 'supabase',
            rememberMe
          });
        } else {
          const { data, error: signUpError } = await supabase.auth.signUp({
            email: trimmedEmail,
            password,
            options: {
              data: { full_name: name.trim() }
            }
          });
          if (signUpError) throw signUpError;
          if (data.session && data.user) {
            onAuthSuccess({
              id: data.user.id,
              name: name.trim(),
              email: data.user.email || trimmedEmail,
              provider: 'supabase',
              rememberMe
            });
          } else {
            setInfoMessage('Account created! Please check your email to confirm your account, then log in.');
            setMode('login');
          }
        }
      } catch (err) {
        setError(err.message || 'Authentication failed. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Local fallback when Supabase env vars are not configured yet
    const derivedName = isLogin
      ? trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      : name.trim();

    setTimeout(() => {
      setIsSubmitting(false);
      onAuthSuccess({
        name: derivedName,
        email: trimmedEmail,
        provider: 'email',
        rememberMe
      });
    }, 250);
  };

  const handleSocialAuth = async (provider) => {
    setError('');
    setInfoMessage('');
    setIsSubmitting(true);

    if (isSupabaseConfigured && supabase) {
      try {
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: window.location.origin }
        });
        if (oauthError) throw oauthError;
      } catch (err) {
        setError(err.message || `Could not sign in with ${provider}.`);
        setIsSubmitting(false);
      }
      return;
    }

    const demoUser =
      provider === 'google'
        ? { name: 'Alex', email: 'alex.learner@gmail.com', provider: 'google', rememberMe: true }
        : { name: 'Alex', email: 'alex.learner@facebook.com', provider: 'facebook', rememberMe: true };

    setTimeout(() => {
      setIsSubmitting(false);
      onAuthSuccess(demoUser);
    }, 250);
  };

  const handleForgotPassword = async () => {
    setError('');
    if (!email.trim()) {
      setInfoMessage('Enter your email address above, then click Forgot password? to receive a reset link.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin
        });
        if (resetError) throw resetError;
        setInfoMessage(`Password reset link sent to ${email.trim()}.`);
      } catch (err) {
        setError(err.message || 'Could not send reset email.');
      }
      return;
    }

    setInfoMessage(`Password reset instructions sent to ${email.trim()}.`);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#F4F9F7] text-slate-800 font-sans">
      {/* Left Panel: Auth Form */}
      <div className="relative flex flex-col justify-center items-center px-6 py-10 sm:px-12 lg:px-16 bg-gradient-to-br from-[#F4FBF8] via-[#F7FBFA] to-[#EEF6F9] overflow-hidden">
        {/* Subtle decorative orbs */}
        <div className="pointer-events-none absolute -top-12 right-0 w-40 h-40 rounded-full bg-emerald-300/25 blur-2xl" />
        <div className="pointer-events-none absolute bottom-10 -left-10 w-44 h-44 rounded-full bg-emerald-300/25 blur-2xl" />

        <div className="relative z-10 w-full max-w-sm">
          {/* Brand Header */}
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#635BFF] to-[#5246E5] flex items-center justify-center shadow-md shadow-indigo-500/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900">Learnly</span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-indigo-100 text-indigo-600">
                  AI
                </span>
              </div>
              <span className="text-xs text-slate-500">Adaptive Learning</span>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-xl font-bold text-center text-slate-900 mb-6">
            {isLogin ? 'Login to your account' : 'Create your account'}
          </h1>

          {/* Social Login Buttons */}
          <div className="flex items-center justify-center gap-4 mb-5">
            <button
              type="button"
              onClick={() => handleSocialAuth('google')}
              disabled={isSubmitting}
              aria-label="Continue with Google"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:shadow-md hover:border-slate-300 transition cursor-pointer disabled:opacity-60"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12S6.6 21.8 12 21.8c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                />
                <path
                  fill="#34A853"
                  d="M3.3 7.4l3.2 2.3C7.4 7.7 9.5 6.2 12 6.2c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 8.2 2.2 4.9 4.4 3.3 7.4z"
                />
                <path
                  fill="#FBBC05"
                  d="M12 21.8c2.6 0 4.8-.9 6.4-2.4l-3-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.2 4.9 5.4 8.8 5.4z"
                />
                <path
                  fill="#4285F4"
                  d="M21.6 14.5c0-.5-.1-.9-.1-1.3H12v3.9h5.4c-.3 1.3-1.1 2.4-2.1 3.1l3 2.4c1.8-1.6 3.3-4.1 3.3-8.1z"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => handleSocialAuth('facebook')}
              disabled={isSubmitting}
              aria-label="Continue with Facebook"
              className="w-10 h-10 rounded-full bg-[#1877F2] shadow-sm flex items-center justify-center hover:bg-[#166FE5] hover:shadow-md transition cursor-pointer disabled:opacity-60"
            >
              <svg className="w-5 h-5 text-white fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.2-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.2H8v3h2.5V21h3z" />
              </svg>
            </button>
          </div>

          <p className="text-xs text-center text-slate-500 mb-5">Or use e-mail address</p>

          {/* Feedback Banners */}
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="auth-name">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white/80 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="auth-email">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white/80 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5" htmlFor="auth-password">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-lg border border-slate-300 bg-white/80 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded-full border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[#B83B6E] hover:underline font-medium cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#7F8C98] hover:bg-[#6A7783] text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-60 mt-2"
            >
              {isSubmitting
                ? (isLogin ? 'Logging in...' : 'Creating account...')
                : (isLogin ? 'Login now' : 'Create account')}
            </button>
          </form>

          {/* Toggle Login / Sign-up */}
          <p className="mt-6 text-center text-xs text-slate-600">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={toggleMode}
              className="text-[#B83B6E] font-semibold hover:underline cursor-pointer"
            >
              {isLogin ? 'Join free today' : 'Login now'}
            </button>
          </p>
        </div>
      </div>

      {/* Right Panel: Welcome & Adaptive Learning Illustration */}
      <div className="relative hidden lg:flex flex-col items-center justify-center px-12 py-12 bg-gradient-to-br from-[#D7F3E9] via-[#E5F7F0] to-[#E6F2FA] overflow-hidden">
        {/* Decorative Mint Spheres & Ring */}
        <div className="pointer-events-none absolute -top-6 -left-6 w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400/70 to-teal-500/40 blur-[1px]" />
        <div className="pointer-events-none absolute top-[44%] left-12 w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400/60 to-teal-500/30" />
        <div className="pointer-events-none absolute -top-20 -right-20 w-80 h-80 rounded-full border-[28px] border-emerald-300/30" />

        <div className="relative z-10 max-w-md text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-600 mb-4">
            {isLogin ? 'WELCOME BACK!' : 'WELCOME TO LEARNLY!'}
          </p>
          <h2 className="text-xl font-semibold text-slate-800 leading-relaxed mb-12">
            You&apos;re just one step away from a personalized adaptive learning experience.
          </h2>

          {/* Open Book + Graduation Cap + Growth Chart Illustration */}
          <div className="mx-auto w-56 h-44 flex flex-col items-center justify-center">
            {/* Top green accent bar */}
            <div className="w-44 h-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 mb-3 shadow-sm" />

            <svg
              viewBox="0 0 220 150"
              className="w-52 h-36 drop-shadow-sm"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Book outer cover */}
              <path
                d="M22 24C22 19.5817 25.5817 16 30 16H96C103.732 16 110 22.268 110 30V128C110 123.582 106.418 120 102 120H30C25.5817 120 22 116.418 22 112V24Z"
                fill="#FFFFFF"
                stroke="#1F4E5F"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path
                d="M198 24C198 19.5817 194.418 16 190 16H124C116.268 16 110 22.268 110 30V128C110 123.582 113.582 120 118 120H190C194.418 120 198 116.418 198 112V24Z"
                fill="#FFFFFF"
                stroke="#1F4E5F"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />

              {/* Bookmark ribbon on left */}
              <path
                d="M42 16V58L52 50L62 58V16"
                fill="#A7E3CE"
                stroke="#1F4E5F"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />

              {/* Left page text lines */}
              <line x1="42" y1="76" x2="88" y2="76" stroke="#8CC5B0" strokeWidth="4" strokeLinecap="round" />
              <line x1="42" y1="90" x2="88" y2="90" stroke="#8CC5B0" strokeWidth="4" strokeLinecap="round" />
              <line x1="42" y1="104" x2="74" y2="104" stroke="#8CC5B0" strokeWidth="4" strokeLinecap="round" />

              {/* Right page: Graduation Cap */}
              <path
                d="M154 32L126 44L154 56L182 44L154 32Z"
                fill="#A7E3CE"
                stroke="#1F4E5F"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M136 49V62C136 66 144 70 154 70C164 70 172 66 172 62V49"
                stroke="#1F4E5F"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <line x1="180" y1="45" x2="180" y2="62" stroke="#1F4E5F" strokeWidth="3" strokeLinecap="round" />

              {/* Right page: Upward Growth Arrow */}
              <path
                d="M130 104L146 89L157 98L178 78"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M167 78H178V89"
                stroke="#10B981"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
