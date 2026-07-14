/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import { AppUser, UserRole } from './types';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import AdminDashboard from './components/AdminDashboard';
import TeacherPortal from './components/TeacherPortal';
import StudentPortal from './components/StudentPortal';
import { GraduationCap } from 'lucide-react';
import { verifySession, logoutApi } from './lib/auth-service';

type ViewType = 'landing' | 'auth' | 'portal';

export default function App() {
  const [view, setView] = useState<ViewType>('auth');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Monitor Database Session on mount and view changes
  useEffect(() => {
    let active = true;
    async function checkSession() {
      // Don't show full-screen loader on non-critical switches
      if (view === 'portal' && currentUser) return;
      
      try {
        const user = await verifySession();
        if (active) {
          if (user) {
            setCurrentUser(user);
            setView('portal');
          } else {
            setCurrentUser(null);
            if (view === 'portal') {
              setView('auth');
            }
          }
        }
      } catch (err) {
        console.error('Session verification failed', err);
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, [view]);

  const handleLogin = (user: AppUser) => {
    setCurrentUser(user);
    setView('portal');
  };

  const handleLogout = async () => {
    try {
      setAuthLoading(true);
      await logoutApi();
      try {
        await signOut(auth); // Clear client-side Firebase session too
      } catch (_) {}
      setCurrentUser(null);
      setView('auth');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="w-full min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="p-4 bg-indigo-600/10 border border-indigo-500/30 rounded-3xl shadow-xl shadow-indigo-500/5">
            <GraduationCap className="w-12 h-12 text-indigo-400" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-extrabold tracking-widest text-white uppercase">SGM ERP</h2>
            <p className="text-xs text-indigo-400 font-medium tracking-wide mt-1">Initializing Secure Authentication Gateway...</p>
          </div>
          <div className="w-24 h-1 bg-slate-900 rounded-full overflow-hidden mt-2 relative">
            <div className="absolute top-0 left-0 h-full w-1/2 bg-indigo-500 rounded-full animate-[shimmer_1.5s_infinite]" style={{
              backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'
            }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-950 font-sans text-slate-100 overflow-x-hidden">
      {/* 1. Marketing Landing Page */}
      {view === 'landing' && (
        <LandingPage 
          onNavigateToAuth={(isLogin = true) => {
            setView('auth');
          }} 
        />
      )}

      {/* 2. Interactive Role-based Authorization */}
      {view === 'auth' && (
        <AuthPage 
          onLogin={handleLogin} 
          onBackToHome={() => setView('landing')} 
        />
      )}

      {/* 3. ERP Access Panels */}
      {view === 'portal' && currentUser && (
        <>
          {['super_admin', 'admin', 'principal', 'accountant', 'receptionist'].includes(currentUser.role) && (
            <AdminDashboard user={currentUser} onLogout={handleLogout} />
          )}
          {currentUser.role === 'teacher' && (
            <TeacherPortal user={currentUser} onLogout={handleLogout} />
          )}
          {(currentUser.role === 'student' || currentUser.role === 'parent') && (
            <StudentPortal user={currentUser} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
}

