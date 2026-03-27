import React, { useEffect, useState } from 'react';
import { getHistory } from '../utils/historyStorage';

export default function SearchHistory({ onSelect, refreshTrigger }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, [refreshTrigger]);

  if (history.length === 0) {
    return null;
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div className="bg-white/25 backdrop-blur-xl border border-white/30 shadow-xl rounded-2xl p-6 mt-6">
      <h3 className="text-lg font-bold text-primary mb-4">Search History</h3>
      <div className="flex flex-col gap-2">
        {[...history].reverse().map((entry) => (
          <button
            key={entry.id}
            onClick={() => onSelect(entry)}
            className="flex flex-col sm:flex-row sm:items-center justify-between text-left bg-white/50 hover:bg-white/80 transition-all rounded-xl p-3 border border-white/40 shadow-sm"
          >
            <div className="flex flex-col">
              <span className="font-medium text-sm text-primary">
                {entry.origin.name} <span className="text-secondary mx-1">→</span> {entry.destination.name}
              </span>
              <span className="text-xs text-secondary-dark mt-0.5">
                Weight: {entry.weight}g
                {entry.length && entry.width && entry.height 
                  ? ` | Dimensions: ${entry.length}x${entry.width}x${entry.height}cm` 
                  : ''}
              </span>
            </div>
            <span className="text-xs text-secondary-light mt-2 sm:mt-0 whitespace-nowrap">
              {formatDate(entry.timestamp)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
