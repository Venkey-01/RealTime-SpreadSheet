import React, { useState } from 'react';
import { ArrowLeft, Check, Cloud, CloudOff, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Presence } from './Presence';
import { Collaborator } from '@/hooks/usePresence';

interface ToolbarProps {
  title: string;
  saving: boolean;
  error: string | null;
  onUpdateTitle: (newTitle: string) => void;
  collaborators: Collaborator[];
}

export const Toolbar = ({ title, saving, error, onUpdateTitle, collaborators }: ToolbarProps) => {
  const router = useRouter();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(title);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (tempTitle.trim() && tempTitle !== title) {
      onUpdateTitle(tempTitle.trim());
    } else {
      setTempTitle(title);
    }
  };

  return (
    <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-2 shadow-sm shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/')}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
          title="Back to Dashboard"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div className="flex flex-col ml-1">
          {isEditingTitle ? (
            <input
              type="text"
              autoFocus
              className="text-lg font-semibold text-slate-800 bg-slate-50 border border-blue-500 rounded px-2 outline-none w-64"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
            />
          ) : (
            <h1 
              className="text-lg font-semibold text-slate-800 hover:bg-slate-100 px-2 rounded cursor-pointer transition-colors max-w-sm truncate"
              onClick={() => {
                setTempTitle(title);
                setIsEditingTitle(true);
              }}
            >
              {title}
            </h1>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 pr-3">
        <div className="flex items-center gap-1.5 text-xs font-medium">
          {error ? (
            <span className="flex items-center text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full shrink-0">
              <CloudOff className="w-3.5 h-3.5 mr-1.5" /> Error syncing
            </span>
          ) : saving ? (
            <span className="flex items-center text-slate-500 shrink-0 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Saving...
            </span>
          ) : (
            <span className="flex items-center text-emerald-600 shrink-0 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
              <Cloud className="w-3.5 h-3.5 mr-1.5" /> Saved to cloud
            </span>
          )}
        </div>
        
        <Presence collaborators={collaborators} />
      </div>
    </div>
  );
};
