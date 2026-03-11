'use client';

import { useAuth } from '@/context/AuthContext';
import { DocumentList } from '@/components/dashboard/DocumentList';
import { LogIn, FileSpreadsheet } from 'lucide-react';

export default function Home() {
  const { user, loading, signInWithGoogle } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex bg-slate-50 min-h-screen items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden p-8 text-center border border-slate-100">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm shadow-blue-100/50">
            <FileSpreadsheet className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 mb-3">
            Real-Time Sheets
          </h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Collaborate on spreadsheets in real-time. Changes are instantly synchronized across all your devices.
          </p>
          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 text-slate-700 font-semibold py-3.5 px-4 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-slate-100"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4 flex items-center justify-between shadow-sm shadow-slate-100/50">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-inner shadow-blue-700/50">
            <FileSpreadsheet className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Real-Time Sheets</h1>
        </div>
        <div className="flex items-center gap-4 border-l border-slate-200 pl-4 ml-2">
          <div className="flex items-center gap-3 pr-2">
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt={user.displayName || 'User'} 
              className="w-9 h-9 rounded-full border border-slate-200 shadow-sm"
              referrerPolicy="no-referrer"
            />
            <span className="text-sm font-medium text-slate-700 hidden sm:block">{user.displayName}</span>
          </div>
        </div>
      </header>
      
      <main className="max-w-6xl mx-auto px-6 py-10">
        <DocumentList />
      </main>
    </div>
  );
}
