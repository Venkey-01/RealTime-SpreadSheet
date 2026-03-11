import React from 'react';
import { Collaborator } from '@/hooks/usePresence';
import { useAuth } from '@/context/AuthContext';

interface PresenceProps {
  collaborators: Collaborator[];
}

export const Presence = ({ collaborators }: PresenceProps) => {
  const { user } = useAuth();
  
  // Filter out the current user from the displayed avatars to avoid mirroring
  const others = collaborators.filter((c) => c.uid !== user?.uid);

  if (others.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 ml-4 border-l border-slate-200 pl-4">
      <span className="text-xs text-slate-500 font-medium whitespace-nowrap hidden md:inline">
        {others.length} editing
      </span>
      <div className="flex -space-x-2 overflow-hidden px-1">
        {others.slice(0, 4).map((c, i) => (
          <div key={c.uid} className="relative group cursor-pointer" style={{ zIndex: 10 - i }}>
            <img
              src={c.photoURL || `https://ui-avatars.com/api/?name=${c.displayName}&background=0D8ABC&color=fff`}
              alt={c.displayName}
              title={c.displayName}
              className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-slate-200 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        ))}
        {others.length > 4 && (
          <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-600 ring-1 ring-slate-200 z-0">
            +{others.length - 4}
          </div>
        )}
      </div>
    </div>
  );
};
