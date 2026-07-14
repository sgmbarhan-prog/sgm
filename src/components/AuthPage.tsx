import React, { useState } from 'react';
import { 
  Shield, 
  BookOpen, 
  GraduationCap, 
  Users, 
  CheckCircle, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  User, 
  Phone, 
  UserCheck, 
  FileText,
  KeyRound
} from 'lucide-react';
import { AppUser } from '../types.ts';
import { auth, googleProvider, signInWithPopup } from '../lib/firebase.ts';
import { setAuthToken, getApiUrl, getJsonResponse } from '../lib/auth-service.ts';

interface AuthPageProps {
  onLogin: (user: AppUser) => void;
  onBackToHome: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export default function AuthPage({ onLogin, onBackToHome }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<string>('admin');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Login & Register form states
  const [identifier, setIdentifier] = useState(''); // Username or Email
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Registration specific states
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regRole, setRegRole] = useState('student');

  // Forgot / Reset password states
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [testResetToken, setTestResetToken] = useState('');

  const rolesConfig = [
    { id: 'super_admin', label: 'Super Admin', icon: Shield, desc: 'Global ERP configuration', color: 'from-purple-600 to-indigo-700' },
    { id: 'admin', label: 'Admin', icon: Shield, desc: 'School administration & reports', color: 'from-indigo-500 to-blue-600' },
    { id: 'principal', label: 'Principal', icon: UserCheck, desc: 'Academic supervisor access', color: 'from-rose-500 to-pink-600' },
    { id: 'teacher', label: 'Teacher', icon: BookOpen, desc: 'Mark gradebooks & attendance', color: 'from-emerald-500 to-teal-600' },
    { id: 'student', label: 'Student', icon: GraduationCap, desc: 'View grades & curriculum', color: 'from-violet-500 to-purple-600' },
    { id: 'parent', label: 'Parent', icon: Users, desc: 'Settle invoices & tracking', color: 'from-amber-500 to-orange-600' },
  ];

  const activeRoleColor = rolesConfig.find(r => r.id === role)?.color || 'from-indigo-500 to-blue-600';

  // Traditional Username/Email + Password Authentication
  const handleCredentialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setErrorMsg('Institutional Username/Email and Password are required');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const targetUrl = getApiUrl('/api/auth/login');
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await getJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Identity verification failed');
      }

      setAuthToken(data.token);
      setSuccessMsg(`Identity verified! Welcoming ${data.user.name}...`);
      if (rememberMe) {
        localStorage.setItem('sgm_saved_username', identifier);
      } else {
        localStorage.removeItem('sgm_saved_username');
      }

      setTimeout(() => {
        onLogin({
          id: data.user.id,
          name: data.user.name,
          username: data.user.username,
          email: data.user.email,
          role: data.user.role,
          avatarUrl: data.user.avatarUrl
        });
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Server connection failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Google SSO Authentication Proxy
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      // Trigger Google popup client-side
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      // Submit Token to backend database-driven SSO endpoint
      const targetUrl = getApiUrl('/api/auth/google-login');
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, role }),
      });

      const data = await getJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'SSO Handshake failed on ERP server');
      }

      setAuthToken(data.token);
      setSuccessMsg(`SSO Verified! Access granted to ${data.user.name}.`);

      setTimeout(() => {
        onLogin({
          id: data.user.id,
          name: data.user.name,
          username: data.user.username,
          email: data.user.email,
          role: data.user.role,
          avatarUrl: data.user.avatarUrl
        });
      }, 800);
    } catch (error: any) {
      console.error('Google Auth Handshake Error:', error);
      let message = 'Failed to authenticate with Google. Ensure email is registered.';
      if (error.code === 'auth/popup-closed-by-user') {
        message = 'SSO popup closed. Try again.';
      } else if (error.message) {
        message = error.message;
      }
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  // General Portal Self-Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFullName || !regUsername || !regEmail || !regPassword) {
      setErrorMsg('All mandatory registration fields must be completed');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const targetUrl = getApiUrl('/api/auth/register');
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regFullName,
          username: regUsername,
          email: regEmail,
          password: regPassword,
          mobile: regMobile,
          role: regRole
        }),
      });

      const data = await getJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setAuthToken(data.token);
      setSuccessMsg('Institutional account provisioned successfully! Logging in...');
      setTimeout(() => {
        onLogin({
          id: data.user.id,
          name: data.user.name,
          username: data.user.username,
          email: data.user.email,
          role: data.user.role,
          avatarUrl: data.user.avatarUrl
        });
      }, 800);
    } catch (err: any) {
      setErrorMsg(err.message || 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  };

  // Request Password Reset Link
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      setErrorMsg('Email address is required');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const targetUrl = getApiUrl('/api/auth/forgot-password');
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await getJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Forgot password request failed');
      }

      setSuccessMsg('Reset link dispatched! Enter the secure verification token below.');
      if (data.testResetToken) {
        setTestResetToken(data.testResetToken);
      }
      setMode('reset');
    } catch (err: any) {
      setErrorMsg(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  // Submit Password Reset Form
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const tokenToUse = resetToken || testResetToken;
    if (!tokenToUse || !newPassword) {
      setErrorMsg('Token and New Password are required');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const targetUrl = getApiUrl('/api/auth/reset-password');
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tokenToUse, newPassword }),
      });

      const data = await getJsonResponse(res);
      if (!res.ok) {
        throw new Error(data.error || 'Reset failed');
      }

      setSuccessMsg('Password updated! Redirecting to login...');
      setTimeout(() => {
        setMode('login');
        setPassword('');
        setErrorMsg('');
        setSuccessMsg('');
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to apply new password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Dynamic background glow based on selected login role */}
      <div className={`absolute w-[450px] h-[450px] rounded-full blur-[130px] bg-gradient-to-tr ${activeRoleColor} opacity-15 top-0 left-0 transition-all duration-1000`} />
      <div className="absolute w-[350px] h-[350px] rounded-full blur-[120px] bg-indigo-600 opacity-10 bottom-0 right-0" />

      {/* Hex/Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff02_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

      <div className="w-full max-w-6xl grid lg:grid-cols-12 gap-8 items-center relative z-10 my-6">
        
        {/* Left Hand: App Branding & Mission */}
        <div className="lg:col-span-5 text-slate-100 space-y-6 lg:pr-6 text-center lg:text-left">
          <div className="flex items-center gap-3 justify-center lg:justify-start">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-xl shadow-indigo-500/10">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent uppercase">
              SGM SIKSHA SAMITI
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              School ERP <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Gateway Portal
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-lg mx-auto lg:mx-0">
              Saraswati Gyan Mandir ERP system. Seamlessly connect students, faculty, and administrative staff through our database-secured centralized cloud suite.
            </p>
          </div>

          <div className="hidden lg:block border-t border-slate-800/80 pt-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-indigo-400 mt-0.5">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">Database-Driven Security</p>
                <p className="text-xs text-slate-400">All authentication requests are validated server-side. Passwords are encrypted with blowfish bcrypt rounds to guarantee secure access.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-emerald-400 mt-0.5">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">Multi-Role Support (RBAC)</p>
                <p className="text-xs text-slate-400">Restricted access control rules isolate back-office administrative registers from educational modules to safeguard records integrity.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hand: Interactive Login Forms Card */}
        <div className="lg:col-span-7 w-full">
          <div className="dark-glass-panel rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
            
            {/* Dynamic Alerts */}
            {errorMsg && (
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-xs text-center font-semibold leading-relaxed mb-4 animate-shake">
                ⚠️ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs text-center font-semibold flex items-center justify-center gap-2 mb-4">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Render LOGIN Mode */}
            {mode === 'login' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center lg:text-left">
                    1. Select Institutional Access Role
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {rolesConfig.map((r) => {
                      const Icon = r.icon;
                      const isSelected = role === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          id={`role-btn-${r.id}`}
                          onClick={() => {
                            setRole(r.id);
                            setErrorMsg('');
                          }}
                          className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border text-center transition-all duration-300 cursor-pointer ${
                            isSelected
                              ? `bg-gradient-to-br ${r.color} text-white border-transparent shadow-lg shadow-indigo-500/15 scale-[1.03]`
                              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                          }`}
                        >
                          <Icon className="w-4 h-4 mb-1" />
                          <span className="text-[10px] font-bold truncate max-w-full px-0.5">{r.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={handleCredentialLogin} className="space-y-4">
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                      2. Institutional Credentials
                    </label>

                    {/* Username or Email */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="w-4 h-4 text-slate-500" />
                      </div>
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="Username or Institutional Email"
                        className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>

                    {/* Password */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="w-4 h-4 text-slate-500" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Secure Password"
                        className="w-full pl-10 pr-10 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-medium text-slate-400 px-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-950 w-4 h-4"
                      />
                      <span>Remember Me</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Sign In to ERP Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-800" />
                  <span className="flex-shrink mx-4 text-xs font-semibold text-slate-500 uppercase tracking-widest">Or Continue With</span>
                  <div className="flex-grow border-t border-slate-800" />
                </div>

                {/* Google Sign In Option */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-3 px-6 rounded-xl font-bold text-xs text-slate-300 bg-slate-950 border border-slate-800 hover:bg-slate-900 active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Verify Identity via Google Account</span>
                </button>

                <div className="text-center">
                  <p className="text-xs text-slate-500">
                    Don't have an institutional account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setErrorMsg('');
                        setSuccessMsg('');
                      }}
                      className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Onboard Register
                    </button>
                  </p>
                </div>
              </div>
            )}

            {/* Render REGISTER Mode */}
            {mode === 'register' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight mb-1">Central Self-Onboarding</h3>
                  <p className="text-xs text-slate-400">
                    Register a new student or parent profile to receive credentials dynamically linked with PostgreSQL.
                  </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {/* Full Name */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <input
                        type="text"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="Full Legal Name"
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>

                    {/* Username */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <input
                        type="text"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="Desired Username"
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="Institutional Email Address"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  {/* Mobile & Role Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Mobile */}
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <input
                        type="tel"
                        value={regMobile}
                        onChange={(e) => setRegMobile(e.target.value)}
                        placeholder="Mobile Contact"
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>

                    {/* Role selector dropdown */}
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    >
                      <option value="student">Student</option>
                      <option value="parent">Parent</option>
                      <option value="teacher">Teacher</option>
                    </select>
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="High-entropy Password"
                      className="w-full pl-8 pr-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-6 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Submit Registration Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            )}

            {/* Render FORGOT Password Mode */}
            {mode === 'forgot' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight mb-1">Verify Institutional Account</h3>
                  <p className="text-xs text-slate-400">
                    Input your registered institutional email. We will generate a secure reset token directly within our cloud suite databases.
                  </p>
                </div>

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="w-4 h-4 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="Registered Institutional Email Address"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Request Password Reset Token</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              </div>
            )}

            {/* Render RESET Password Mode */}
            {mode === 'reset' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight mb-1">Reset Account Password</h3>
                  <p className="text-xs text-slate-400">
                    Verify reset token from database registers and configure new security parameters.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  {/* Secure Token input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <KeyRound className="w-4 h-4 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      value={resetToken || testResetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Input Password Reset Token"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  {/* New Password input */}
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock className="w-4 h-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Configure New Password"
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Apply New Password</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Cancel Reset
                  </button>
                </div>
              </div>
            )}

            {/* Back button and footer metadata */}
            <div className="border-t border-slate-800/60 pt-4 mt-6 flex items-center justify-between text-[11px] text-slate-500">
              <button
                type="button"
                onClick={onBackToHome}
                className="hover:text-slate-300 transition-colors cursor-pointer"
              >
                ← Landing Site
              </button>
              <span>Verified ERP Gateway</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
