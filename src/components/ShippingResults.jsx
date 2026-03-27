import React, { useState, useMemo } from 'react';
import ServiceCard from './ServiceCard';
import { determineRecommendation } from '../utils/rateCalculator';

// --- Sub-Components ---

function LoadingState() {
  return (
    <div className="py-12 flex justify-center items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="bg-white/25 backdrop-blur-xl border border-white/30 shadow-xl rounded-2xl p-8 text-center text-secondary-dark mt-6">
      <p className="text-lg font-medium">{message}</p>
    </div>
  );
}

function FilterPills({ types, selected, onChange }) {
  const formatPillName = (type) => {
    if (type === 'Semua') return 'All';
    if (type === 'same_day') return 'Same Day';
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <>
      {types.map((type) => (
        <button
          key={type}
          onClick={() => onChange(type)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            selected === type
              ? 'bg-primary text-white shadow-md'
              : 'bg-white/30 backdrop-blur-md text-secondary-dark border border-white/20 hover:bg-white/40'
          }`}
        >
          {formatPillName(type)}
        </button>
      ))}
    </>
  );
}

function CourierDropdown({ couriers, selected, onChange }) {
  if (couriers.length <= 2) return null; // Hide if only "All" and 1 courier

  return (
    <div className="relative inline-flex">
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className={`appearance-none outline-none pl-4 pr-9 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
          selected === 'Semua'
            ? 'bg-white/30 backdrop-blur-md text-secondary-dark border border-white/20 hover:bg-white/40'
            : 'bg-primary text-white shadow-md border-transparent'
        }`}
      >
        {couriers.map((courier) => (
          <option key={courier} value={courier} className="text-primary bg-white">
            {courier === 'Semua' ? 'All Couriers' : courier}
          </option>
        ))}
      </select>
      <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 ${selected === 'Semua' ? 'text-secondary' : 'text-white'}`}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

// --- Hooks ---

function useShippingFilterAndSort(results, filter, courierFilter) {
  return useMemo(() => {
    const rawResults = results || [];
    
    // Identify service type pills and courier dropdown
    const uniqueTypes = ['Semua', ...new Set(rawResults.map((r) => r.serviceType))];
    const uniqueCouriers = ['Semua', ...new Set(rawResults.map((r) => r.courierName))];

    // Filter data based on criteria
    const filteredResults = rawResults.filter((r) => {
      const matchType = filter === 'Semua' || r.serviceType === filter;
      const matchCourier = courierFilter === 'Semua' || r.courierName === courierFilter;
      return matchType && matchCourier;
    });

    // Determine top recommendation for filtered subset
    const recommendation = determineRecommendation(filteredResults);

    // Sorting process
    const sortedResults = [...filteredResults].sort((a, b) => {
      const isARecc = recommendation && a.courierId === recommendation.courierId && a.serviceType === recommendation.serviceType;
      const isBRecc = recommendation && b.courierId === recommendation.courierId && b.serviceType === recommendation.serviceType;

      if (isARecc && !isBRecc) return -1;
      if (!isARecc && isBRecc) return 1;

      if (a.courierName < b.courierName) return -1;
      if (a.courierName > b.courierName) return 1;

      return a.finalPrice - b.finalPrice;
    });

    return { uniqueTypes, uniqueCouriers, sortedResults, recommendation };
  }, [results, filter, courierFilter]);
}

// --- Main Container ---

export default function ShippingResults({ results, isLoading }) {
  const [filter, setFilter] = useState('Semua');
  const [courierFilter, setCourierFilter] = useState('Semua');

  const { 
    uniqueTypes, 
    uniqueCouriers, 
    sortedResults, 
    recommendation 
  } = useShippingFilterAndSort(results, filter, courierFilter);

  if (isLoading) return <LoadingState />;

  // Initial check: if entire dataset is empty
  if (!results || results.length === 0) {
    return <EmptyState message="No shipping services available for this route" />;
  }

  return (
    <div className="mt-8 space-y-4 animate-in fade-in duration-500">
      <div className="px-2 mb-6">
        <h2 className="text-xl font-bold text-primary mb-3">Shipping Search Results</h2>
        
        <div className="flex flex-wrap gap-2">
          <FilterPills 
            types={uniqueTypes} 
            selected={filter} 
            onChange={setFilter} 
          />
          <CourierDropdown 
            couriers={uniqueCouriers} 
            selected={courierFilter} 
            onChange={setCourierFilter} 
          />
        </div>
      </div>
      
      {sortedResults.length === 0 ? (
        <EmptyState message="No services matching current filters" />
      ) : (
        <div className="grid gap-4">
          {sortedResults.map((rate, index) => {
            const isRecommended = recommendation 
              && rate.courierId === recommendation.courierId 
              && rate.serviceType === recommendation.serviceType;
              
            return (
              <ServiceCard 
                key={`${rate.courierId}-${rate.serviceType}-${index}`} 
                rate={rate} 
                isRecommended={!!isRecommended} 
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
