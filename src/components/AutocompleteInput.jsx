import React, { useState, useEffect, useRef } from 'react';
import { searchArea } from '../utils/areaSearch';

export default function AutocompleteInput({
  label,
  placeholder,
  value,
  onChange,
  debounceMs = 300,
  areas = [],
}) {
  const [query, setQuery] = useState(value ? value.name : '');
  const [results, setResults] = useState({ regencies: [], districts: [] });
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (value) {
      setQuery(value.name);
    } else {
      setQuery('');
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef]);

  useEffect(() => {
    if (!query) {
      setResults({ regencies: [], districts: [] });
      setIsOpen(false);
      return;
    }

    if (value && query === value.name) {
      return;
    }

    const timer = setTimeout(() => {
      const searchResults = searchArea(query, areas);
      setResults(searchResults);
      if (searchResults.regencies.length > 0 || searchResults.districts.length > 0) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, areas, debounceMs, value]);

  const handleSelect = (area) => {
    setQuery(area.name);
    setIsOpen(false);
    onChange(area);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    if (!e.target.value) {
      onChange(null);
    }
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
      {label && (
        <label className="block text-sm text-secondary-dark font-medium mb-1">
          {label}
        </label>
      )}
      <input
        type="text"
        className="w-full px-4 py-3 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all text-primary"
        placeholder={placeholder}
        value={query}
        onChange={handleInputChange}
        onFocus={() => {
          if (query && (results.regencies.length > 0 || results.districts.length > 0)) {
            setIsOpen(true);
          }
        }}
      />

      {isOpen && (
        <div className="absolute z-10 w-full mt-2 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-auto">
          {results.regencies.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-1 text-xs font-semibold text-secondary-light uppercase tracking-wider">
                Regency/City
              </div>
              {results.regencies.map((area) => (
                <button
                  key={`reg-${area.code}`}
                  type="button"
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100/80 transition-colors cursor-pointer"
                  onClick={() => handleSelect(area)}
                >
                  <span className="font-medium text-primary">{area.name}</span>
                  <span className="ml-2 text-secondary text-xs">
                    {area.parentName}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.districts.length > 0 && (
            <div className={`py-2 ${results.regencies.length > 0 ? 'border-t border-gray-100' : ''}`}>
              <div className="px-4 py-1 text-xs font-semibold text-secondary-light uppercase tracking-wider">
                District
              </div>
              {results.districts.map((area) => (
                <button
                  key={`dist-${area.code}`}
                  type="button"
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100/80 transition-colors cursor-pointer"
                  onClick={() => handleSelect(area)}
                >
                  <span className="font-medium text-primary">{area.name}</span>
                  <span className="ml-2 text-secondary text-xs">
                    {area.parentName}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
