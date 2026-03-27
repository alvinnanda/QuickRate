import React, { useState, useEffect } from 'react';
import ShippingCalculatorSection from './components/ShippingCalculatorSection';
import { loadAreaData } from './utils/loadAreaData';
import couriersData from './data/couriers.json';

function App() {
  const [areas, setAreas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAreas() {
      try {
        const loadedAreas = await loadAreaData();
        setAreas(loadedAreas);
      } catch (error) {
        console.error('Failed to load area data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAreas();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-center items-center font-sans">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
        <p className="mt-4 text-secondary-dark font-medium">Loading area data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-primary font-sans relative overflow-hidden">
      {/* Background Accents for Glassmorphism */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400/20 rounded-full blur-[120px] pointer-events-none"></div>

      <main className="flex-grow relative z-10">
        <div className="bg-transparent min-h-screen">
          <ShippingCalculatorSection areas={areas} couriers={couriersData} />
        </div>
      </main>
    </div>
  );
}

export default App;
