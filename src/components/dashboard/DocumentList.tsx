'use client';

import React, { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { FilePlus, FileText, Clock, FileSpreadsheet } from 'lucide-react';

interface DocumentMeta {
  id: string;
  title: string;
  updatedAt: number;
  ownerName: string;
}

export const DocumentList = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'documents'),
      where('ownerId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const docs: DocumentMeta[] = [];
      snapshot.forEach((doc) => {
        docs.push({ id: doc.id, ...doc.data() } as DocumentMeta);
      });
      setDocuments(docs);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const createDocument = async () => {
    if (!user) return;
    setIsCreating(true);
    try {
      const docRef = await addDoc(collection(db, 'documents'), {
        title: 'Untitled Spreadsheet',
        ownerId: user.uid,
        ownerName: user.displayName || 'Anonymous',
        updatedAt: Date.now(),
        cells: {}
      });
      router.push(`/d/${docRef.id}`);
    } catch (error) {
      console.error('Error creating document:', error);
      setIsCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-48 rounded-xl bg-slate-100 animate-pulse border border-slate-200"></div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Recent Documents</h2>
        <button
          onClick={createDocument}
          disabled={isCreating}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-600/20"
        >
          {isCreating ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <FilePlus className="w-5 h-5" />
          )}
          <span>New Spreadsheet</span>
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm border-dashed">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No spreadsheets yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-6">Create your first spreadsheet to start collaborating in real-time with your team.</p>
          <button 
            onClick={createDocument}
            className="text-blue-600 font-medium hover:text-blue-700 transition"
          >
            Create one now &rarr;
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => router.push(`/d/${doc.id}`)}
              className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="h-32 bg-slate-50 border-b border-slate-100 flex items-center justify-center relative overflow-hidden group-hover:bg-blue-50/50 transition-colors">
                <FileSpreadsheet className="w-12 h-12 text-slate-300 group-hover:text-blue-500/80 transition-colors" />
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-slate-800 truncate mb-1" title={doc.title}>
                    {doc.title}
                  </h3>
                  <div className="flex items-center text-xs text-slate-500 gap-1 mt-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
