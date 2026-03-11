'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Grid } from '@/components/spreadsheet/Grid';
import { useRouter } from 'next/navigation';

export default function DocumentPage({ params }: { params: { id: string } }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      <Grid docId={params.id} />
    </main>
  );
}
