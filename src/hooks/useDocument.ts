import { useState, useEffect, useCallback } from 'react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface SpreadsheetDoc {
  id: string;
  title: string;
  ownerId: string;
  updatedAt: number;
  cells?: Record<string, { value: string; timestamp: number }>;
}

export const useDocument = (docId: string) => {
  const [document, setDocument] = useState<SpreadsheetDoc | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!docId) return;

    const unsub = onSnapshot(
      doc(db, 'documents', docId), 
      (docSnap) => {
        if (docSnap.exists()) {
          setDocument({ id: docSnap.id, ...docSnap.data() } as SpreadsheetDoc);
        } else {
          setError('Document does not exist.');
        }
      },
      (err) => {
        console.error("Firebase Snapshot Error:", err);
        setError("Failed to load document.");
      }
    );

    return () => unsub();
  }, [docId]);

  const updateCell = useCallback(async (cellId: string, value: string) => {
    setSaving(true);
    const cellPath = `cells.${cellId}`;
    
    try {
      await updateDoc(doc(db, 'documents', docId), {
        [cellPath]: { value, timestamp: Date.now() },
        updatedAt: Date.now()
      });
    } catch (err) {
      console.error("Failed to update cell:", err);
      // Optional: rollback optimistic update if we had one
    } finally {
      setSaving(false);
    }
  }, [docId]);

  const updateTitle = useCallback(async (title: string) => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'documents', docId), {
        title,
        updatedAt: Date.now()
      });
    } catch (err) {
      console.error("Failed to update title:", err);
    } finally {
      setSaving(false);
    }
  }, [docId]);

  return { document, updateCell, updateTitle, saving, error };
}
