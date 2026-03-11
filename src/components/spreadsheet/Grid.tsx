'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDocument } from '@/hooks/useDocument';
import { usePresence, Collaborator } from '@/hooks/usePresence';
import { Cell } from './Cell';
import { Toolbar } from './Toolbar';
import { useAuth } from '@/context/AuthContext';

const COLS = 26; // A-Z
const ROWS = 100;

export const Grid = ({ docId }: { docId: string }) => {
  const { user } = useAuth();
  const { document, updateCell, updateTitle, saving, error } = useDocument(docId);
  const { collaborators, updateActiveCell } = usePresence(docId);
  const [activeCell, setActiveCell] = useState<string | null>(null);

  const cols = Array.from({ length: COLS }, (_, i) => String.fromCharCode(65 + i));

  // Update real-time presence cursor when local cursor moves
  useEffect(() => {
    updateActiveCell(activeCell);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCell]);

  const handleCellActivate = useCallback((cellId: string) => {
    setActiveCell(cellId);
  }, []);

  const getCellValue = useCallback((cellId: string) => {
    return document?.cells?.[cellId]?.value || '';
  }, [document]);

  // Handle arrow key navigation between cells
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeCell) return;
      
      // Do not navigate if typing inside an active cell
      if (window.document?.activeElement?.tagName === 'INPUT') return;

      const colChar = activeCell.charAt(0);
      const rowNum = parseInt(activeCell.substring(1));
      
      let newCol = colChar;
      let newRow = rowNum;

      if (e.key === 'ArrowUp') newRow = Math.max(1, rowNum - 1);
      else if (e.key === 'ArrowDown' || e.key === 'Enter') newRow = Math.min(ROWS, rowNum + 1);
      else if (e.key === 'ArrowLeft') newCol = String.fromCharCode(Math.max(65, colChar.charCodeAt(0) - 1));
      else if (e.key === 'ArrowRight' || e.key === 'Tab') {
        newCol = String.fromCharCode(Math.min(65 + COLS - 1, colChar.charCodeAt(0) + 1));
        if (e.key === 'Tab') e.preventDefault();
      }
      else return;

      setActiveCell(`${newCol}${newRow}`);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCell]);

  if (!document) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mb-4"></div>
        <p className="text-slate-500 font-medium">Loading Document...</p>
      </div>
    );
  }

  // Generate an array of renderable headers
  const colHeaders = cols.map(col => (
    <th key={col} className="w-28 bg-slate-100 border-b border-r border-slate-200 px-1 py-1.5 font-medium text-slate-600 text-[13px] sticky top-0 z-30 select-none shadow-sm shadow-slate-200/50">
      {col}
    </th>
  ));

  return (
    <div className="flex flex-col w-full h-full bg-slate-100">
      <Toolbar 
        title={document.title} 
        saving={saving} 
        error={error} 
        onUpdateTitle={updateTitle}
        collaborators={collaborators}
      />
      
      <div className="overflow-auto flex-1 bg-white" onClick={(e) => {
        // Unfocus cell if clicked outside table cells
        if ((e.target as HTMLElement).tagName !== 'TD' && (e.target as HTMLElement).tagName !== 'INPUT') {
          setActiveCell(null);
        }
      }}>
        <table className="border-collapse table-fixed bg-white">
          <thead>
            <tr>
              <th className="w-12 bg-slate-100 border-b border-r border-slate-200 sticky top-0 left-0 z-40 shadow-sm shadow-slate-200/50" />
              {colHeaders}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: ROWS }).map((_, rowIndex) => {
              const rIdx = rowIndex + 1;
              return (
                <tr key={rIdx}>
                  <td className="bg-slate-100 border-b border-r border-slate-200 text-center font-medium text-[13px] text-slate-500 select-none sticky left-0 z-30 w-12 py-1.5 shadow-[1px_0_0_0_rgba(226,232,240,1)]">
                    {rIdx}
                  </td>
                  {cols.map((col) => {
                    const cellId = `${col}${rIdx}`;
                    const cellData = document.cells?.[cellId];
                    return (
                      <Cell
                        key={cellId}
                        id={cellId}
                        value={cellData?.value || ''}
                        isActive={activeCell === cellId}
                        onActivate={() => handleCellActivate(cellId)}
                        onChange={(val) => updateCell(cellId, val)}
                        getCellValue={getCellValue}
                        collaborators={collaborators}
                      />
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
