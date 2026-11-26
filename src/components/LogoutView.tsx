import React from 'react';
import { LogOut, LogIn, Search, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { AuthProvider, UserRole } from '../types';
import { getProviderLabel } from '../services/authService';

interface LogoutViewProps {
  lastSignedOutUser?: {
    name: string;
    role: UserRole;
    provider: AuthProvider;
  } | null;
  onSignBackIn: () => void;
  onBrowsePublic: () => void;
}

export const LogoutView: React.FC<LogoutViewProps> = ({
  lastSignedOutUser,
  onSignBackIn,
  onBrowsePublic
}) => {
  return (
    <div className="w-full max-w-md mx-auto px-4 py-10 sm:py-16 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
          <LogOut className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Session Ended Safely</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            You&apos;ve been logged out
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {lastSignedOutUser ? (
              <>
                Your <strong className="text-slate-200 capitalize">{lastSignedOutUser.role}</strong> session for{' '}
                <strong className="text-white">{lastSignedOutUser.name}</strong> ({getProviderLabel(lastSignedOutUser.provider)} SSO) has been closed.
              </>
            ) : (
              'Your BookATrainer session has been signed out on this device.'
            )}
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            id="btn-logout-signin-again"
            type="button"
            onClick={onSignBackIn}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign Back In (Google / Microsoft / Meta)</span>
          </button>

          <button
            id="btn-logout-browse-public"
            type="button"
            onClick={onBrowsePublic}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl text-xs sm:text-sm border border-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4 text-emerald-400" />
            <span>Browse Public Trainer Directory</span>
          </button>
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Local session token cleared from this browser</span>
        </div>
      </div>
    </div>
  );
};
