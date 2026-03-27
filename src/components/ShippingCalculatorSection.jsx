import React, { useState } from 'react';
import ShippingForm from './ShippingForm';
import SearchHistory from './SearchHistory';
import ShippingResults from './ShippingResults';

export default function ShippingCalculatorSection({ areas, couriers }) {
  const [results, setResults] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const handleResults = (rates) => {
    setResults(rates);
    // trigger history update
    setHistoryRefresh(prev => prev + 1);
  };

  const handleHistorySelect = (entry) => {
    setInitialData(entry);
    setResults(null);
  };

  return (
    <section className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <header className="fixed top-2 left-4 right-4 z-50 flex justify-start px-2 pointer-events-none">
        <div className="bg-white/20 backdrop-blur-2xl border border-white/30 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] rounded-3xl py-2.5 px-6 pointer-events-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center shadow-lg shadow-black/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-lg font-black tracking-tighter bg-gradient-to-r from-black via-gray-700 to-black bg-clip-text text-transparent">
            Shipping Rates
          </h1>
        </div>
      </header>
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 relative">
          <div className="sticky top-8">
            <ShippingForm 
              areas={areas} 
              couriers={couriers} 
              onResults={handleResults} 
              initialData={initialData} 
            />
            <SearchHistory 
              onSelect={handleHistorySelect} 
              refreshTrigger={historyRefresh} 
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          {results ? (
             <ShippingResults results={results} isLoading={false} />
          ) : (
            <div className="bg-white/50 backdrop-blur-md rounded-2xl p-10 mt-6 lg:mt-0 h-full flex flex-col justify-center items-center text-center border border-white/40 shadow-sm min-h-[400px]">
              <div className="w-20 h-20 mb-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">No search performed yet</h3>
              <p className="text-secondary max-w-xs">Please enter origin, destination, and package weight to see estimated rates.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
