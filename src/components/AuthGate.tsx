import React, { useState } from 'react';
import { ShieldCheck, Lock, User, Dumbbell, Loader2, ArrowRight } from 'lucide-react';
import { AuthProvider, AuthUser, PlatformMode, Trainer, UserRole } from '../types';
import { signInWithOAuthProvider } from '../services/authService';

interface AuthGateProps {
  onAuthenticated: (user: AuthUser) => void;
  trainers: Trainer[];
  platformMode?: PlatformMode;
  defaultRole?: UserRole;
  contextTitle?: string;
  contextDescription?: string;
  currentUser?: AuthUser | null;
  requiredRole?: UserRole;
  onSignOut?: () => void;
}

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

const MicrosoftIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
    <rect x="1" y="1" width="9" height="9" fill="#F25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
    <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
    <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
  </svg>
);

const MetaIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.5 7.5C4.2 7.5 2.5 9.7 2.5 12.5C2.5 15.1 4.1 17 6.3 17C8.2 17 9.6 15.6 11.2 13L12.1 11.5C13.5 9.3 14.8 7.5 17.4 7.5C19.8 7.5 21.5 9.6 21.5 12.4C21.5 15.2 19.7 17 17.5 17C15.5 17 14.2 15.6 12.8 13.4"
      stroke="#0081FB"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <path
      d="M6.5 7.5C8.5 7.5 9.8 8.9 11.2 11.1L12.1 12.6C13.6 15 15.1 17 17.5 17"
      stroke="#0064E0"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
  </svg>
);

export const AuthGate: React.FC<AuthGateProps> = ({
  onAuthenticated,
  trainers,
  platformMode = 'web',
  defaultRole = 'client',
  contextTitle = 'Sign in to BookATrainer',
  contextDescription = 'Access your appointments, trainer calendar, and encrypted messaging using your Google, Microsoft, or Meta account.',
  currentUser,
  requiredRole,
  onSignOut
}) => {
  const isMobile = platformMode !== 'web';
  const [selectedRole, setSelectedRole] = useState<UserRole>(requiredRole || defaultRole);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>(trainers[0]?.id || 'tr-1');
  const [loadingProvider, setLoadingProvider] = useState<AuthProvider | null>(null);

  const handleSignIn = async (provider: AuthProvider) => {
    setLoadingProvider(provider);
    try {
      const trainerMatch = trainers.find((t) => t.id === selectedTrainerId);
      const user = await signInWithOAuthProvider(
        provider,
        selectedRole,
        trainerMatch
          ? { id: trainerMatch.id, name: trainerMatch.name, avatarUrl: trainerMatch.avatarUrl }
          : undefined
      );
      onAuthenticated(user);
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className={isMobile ? 'w-full px-3 py-5 animate-fadeIn' : 'w-full max-w-lg mx-auto px-4 py-8 sm:py-12 animate-fadeIn'}>
      <div className={`bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl space-y-5 ${isMobile ? 'p-4' : 'p-6 sm:p-8 space-y-6'}`}>
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {contextTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {contextDescription}
          </p>
        </div>

        {/* Role Mismatch Notice when already signed in with the other role */}
        {currentUser && requiredRole && currentUser.role !== requiredRole && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 text-xs text-amber-200 flex flex-col gap-2">
            <div>
              You are currently signed in as a <strong className="capitalize">{currentUser.role}</strong> ({currentUser.name}). Sign in below as a <strong className="capitalize">{requiredRole}</strong> to view this portal.
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="self-start px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700"
              >
                Sign Out
              </button>
            )}
          </div>
        )}

        {/* Role Selector (Client vs Trainer) */}
        <div className="space-y-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Select Portal View
          </label>
          <div className={isMobile ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-2 gap-2.5'}>
            <button
              id="auth-role-client"
              type="button"
              disabled={Boolean(requiredRole && requiredRole !== 'client')}
              onClick={() => setSelectedRole('client')}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                selectedRole === 'client'
                  ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 disabled:opacity-40'
              }`}
            >
              <div className="flex items-center justify-between">
                <User className={`w-4 h-4 ${selectedRole === 'client' ? 'text-emerald-400' : 'text-slate-500'}`} />
                {selectedRole === 'client' && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">
                    Selected
                  </span>
                )}
              </div>
              <div className="font-bold text-sm text-white">Client View</div>
              <div className="text-[11px] text-slate-400 leading-snug">
                Upcoming sessions, paid vs. used tracker &amp; coach chat
              </div>
            </button>

            <button
              id="auth-role-trainer"
              type="button"
              disabled={Boolean(requiredRole && requiredRole !== 'trainer')}
              onClick={() => setSelectedRole('trainer')}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col gap-1.5 ${
                selectedRole === 'trainer'
                  ? 'bg-teal-500/15 border-teal-400 text-white shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 disabled:opacity-40'
              }`}
            >
              <div className="flex items-center justify-between">
                <Dumbbell className={`w-4 h-4 ${selectedRole === 'trainer' ? 'text-teal-400' : 'text-slate-500'}`} />
                {selectedRole === 'trainer' && (
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-400 text-slate-950">
                    Selected
                  </span>
                )}
              </div>
              <div className="font-bold text-sm text-white">Trainer View</div>
              <div className="text-[11px] text-slate-400 leading-snug">
                Interactive calendar, client locations &amp; session scheduling
              </div>
            </button>
          </div>
        </div>

        {/* Trainer Profile Picker (when Trainer View selected) */}
        {selectedRole === 'trainer' && trainers.length > 0 && (
          <div className="space-y-1.5">
            <label htmlFor="auth-trainer-profile" className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Trainer Account
            </label>
            <select
              id="auth-trainer-profile"
              value={selectedTrainerId}
              onChange={(e) => setSelectedTrainerId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-teal-400"
            >
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.city}, {t.state}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* OAuth Provider Buttons — No Local Password Auth */}
        <div className="space-y-2.5 pt-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Continue with Federated Sign-In
          </div>

          <button
            id="btn-oauth-google"
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSignIn('google')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-xs sm:text-sm transition-all shadow-sm"
          >
            <span className="flex items-center gap-3">
              {loadingProvider === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
              ) : (
                <GoogleIcon />
              )}
              <span>
                {loadingProvider === 'google' ? 'Connecting to Google...' : 'Continue with Google'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-slate-500" />
          </button>

          <button
            id="btn-oauth-microsoft"
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSignIn('microsoft')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 hover:border-slate-600 disabled:opacity-60 text-white font-bold text-xs sm:text-sm border border-slate-700 transition-all"
          >
            <span className="flex items-center gap-3">
              {loadingProvider === 'microsoft' ? (
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              ) : (
                <MicrosoftIcon />
              )}
              <span>
                {loadingProvider === 'microsoft' ? 'Connecting to Microsoft...' : 'Continue with Microsoft'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            id="btn-oauth-meta"
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSignIn('meta')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 hover:border-slate-600 disabled:opacity-60 text-white font-bold text-xs sm:text-sm border border-slate-700 transition-all"
          >
            <span className="flex items-center gap-3">
              {loadingProvider === 'meta' ? (
                <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
              ) : (
                <MetaIcon />
              )}
              <span>
                {loadingProvider === 'meta' ? 'Connecting to Meta...' : 'Continue with Meta'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Security Note */}
        <div className="pt-2 border-t border-slate-800 flex items-start gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Passwordless OAuth only — BookATrainer does not store local passwords. Demo OAuth mode is active for instant preview.
          </span>
        </div>
      </div>
    </div>
  );
};
