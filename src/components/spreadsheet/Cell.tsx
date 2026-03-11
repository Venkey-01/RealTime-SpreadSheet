import React, { useState, useEffect, useRef } from 'react';
import { evaluateFormula } from '@/lib/formulaParser';
import { Collaborator } from '@/hooks/usePresence';

interface CellProps {
  id: string;
  value: string;
  isActive: boolean;
  onActivate: () => void;
  onChange: (val: string) => void;
  getCellValue: (id: string) => string;
  collaborators: Collaborator[];
}

// Fixed color palette for collaborators based on their UIDs
const colors = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#2dd4bf', '#38bdf8', '#818cf8', '#c084fc', '#f472b6'];

const getCollabColor = (uid: string) => {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = uid.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export const Cell = React.memo(({ id, value, isActive, onActivate, onChange, getCellValue, collaborators }: CellProps) => {
  const [editValue, setEditValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  // Recompute the displayed formula
  const computed = evaluateFormula(value, getCellValue);

  // Sync internal edit state when external value changes
  useEffect(() => {
    setEditValue(value);
  }, [value]);

  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isActive]);

  const handleBlur = () => {
    if (editValue !== value) {
      onChange(editValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
      // Grid component handles 'Enter' key routing to move cell down
    }
  };

  // Find if another collaborator is on this cell
  const collabOnCell = collaborators.find(c => c.activeCell === id);
  const collabColor = collabOnCell ? getCollabColor(collabOnCell.uid) : 'transparent';

  return (
    <td 
      className={`border-b border-r border-slate-200 p-0 m-0 min-w-[100px] h-8 relative select-none
        ${isActive ? 'z-20 bg-blue-50/20' : 'bg-white hover:bg-slate-50'}
      `}
      style={{
        outline: isActive ? '2px solid #2563eb' : collabOnCell ? `2px solid ${collabColor}` : undefined,
        outlineOffset: '-1px'
      }}
      onMouseDown={onActivate}
    >
      {/* Collaborator cursor label */}
      {collabOnCell && !isActive && (
        <div 
          className="absolute -top-6 right-0 text-white text-[10px] font-medium px-1.5 py-0.5 rounded shadow-sm z-30 whitespace-nowrap pointer-events-none"
          style={{ backgroundColor: collabColor }}
        >
          {collabOnCell.displayName?.split(' ')[0] || 'User'}
        </div>
      )}

      {isActive ? (
        <input
          ref={inputRef}
          className="w-full h-full p-1.5 outline-none text-sm absolute inset-0 bg-white"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <div className="w-full h-full p-1.5 text-sm overflow-hidden whitespace-nowrap text-ellipsis text-slate-800">
          {computed}
        </div>
      )}
    </td>
  );
});

Cell.displayName = 'Cell';
