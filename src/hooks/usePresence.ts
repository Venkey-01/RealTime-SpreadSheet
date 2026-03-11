import { useEffect, useState } from 'react';
import { ref, onValue, set, onDisconnect } from 'firebase/database';
import { rtdb } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

export interface Collaborator {
  uid: string;
  displayName: string;
  photoURL: string;
  lastActive: number;
  activeCell: string | null;
}

export const usePresence = (docId: string) => {
  const { user } = useAuth();
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);

  useEffect(() => {
    if (!user || !docId) return;

    const userRef = ref(rtdb, `presence/${docId}/${user.uid}`);
    
    // Initial presence payload
    const payload = {
      uid: user.uid,
      displayName: user.displayName || 'Anonymous User',
      photoURL: user.photoURL || '',
      lastActive: Date.now(),
      activeCell: null
    };

    set(userRef, payload);

    // Auto-remove when window closes or internet drops
    onDisconnect(userRef).remove();

    // Listen to changes in other collaborators
    const docRef = ref(rtdb, `presence/${docId}`);
    const unsub = onValue(docRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Filter out stale users optionally (e.g., > 1 hour)
        setCollaborators(Object.values(data));
      } else {
        setCollaborators([]);
      }
    });

    return () => {
      // Clean up manually on leaving the page
      set(userRef, null);
      unsub();
    };
  }, [docId, user]);

  const updateActiveCell = (cellId: string | null) => {
    if (!user || !docId) return;
    const cellRef = ref(rtdb, `presence/${docId}/${user.uid}/activeCell`);
    set(cellRef, cellId);
    const timeRef = ref(rtdb, `presence/${docId}/${user.uid}/lastActive`);
    set(timeRef, Date.now());
  };

  return { collaborators, updateActiveCell };
};
