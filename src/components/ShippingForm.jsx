import React, { useState, useEffect } from 'react';
import AutocompleteInput from './AutocompleteInput';
import { calculateRate } from '../utils/rateCalculator';
import { saveHistory } from '../utils/historyStorage';

export default function ShippingForm({ areas, couriers, onResults, initialData }) {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');

  useEffect(() => {
    if (initialData) {
      setOrigin(initialData.origin);
      setDestination(initialData.destination);
      setWeight(initialData.weight ? initialData.weight.toString() : '');
      setLength(initialData.length ? initialData.length.toString() : '');
      setWidth(initialData.width ? initialData.width.toString() : '');
      setHeight(initialData.height ? initialData.height.toString() : '');
    }
  }, [initialData]);

  const parsedWeight = Number(weight);
  const isWeightInvalid = weight !== '' && (isNaN(parsedWeight) || parsedWeight <= 0);
  
  const l = Number(length);
  const w = Number(width);
  const h = Number(height);
  const hasDimensionsInput = length !== '' || width !== '' || height !== '';
  const isDimensionsInvalid = hasDimensionsInput && (
    (length !== '' && l <= 0) || 
    (width !== '' && w <= 0) || 
    (height !== '' && h <= 0)
  );

  const isFormValid = origin && destination && weight !== '' && !isWeightInvalid && !isDimensionsInvalid;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    const rates = calculateRate(
      parsedWeight, 
      l || 0, 
      w || 0, 
      h || 0, 
      couriers
    );
    
    onResults(rates);

    saveHistory({
      id: Date.now().toString(),
      origin,
      destination,
      weight: parsedWeight,
      length: l || 0,
      width: w || 0,
      height: h || 0,
      timestamp: Date.now()
    });
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="bg-white/25 backdrop-blur-xl border border-white/30 shadow-xl rounded-2xl p-6"
    >
      <div className="space-y-4">
        <AutocompleteInput
          label="Shipping Origin"
          placeholder="Type city/regency or district"
          value={origin}
          onChange={setOrigin}
          areas={areas}
        />
        
        <AutocompleteInput
          label="Shipping Destination"
          placeholder="Type city/regency or district"
          value={destination}
          onChange={setDestination}
          areas={areas}
        />

        <div>
          <label className="block text-sm text-secondary-dark font-medium mb-1">
            Package Weight (grams)
          </label>
          <input
            type="number"
            className={`w-full px-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black transition-all text-primary ${
              isWeightInvalid ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-transparent'
            }`}
            placeholder="1000"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          {isWeightInvalid && (
            <p className="mt-1 text-sm text-red-500">Weight must be greater than 0g</p>
          )}
        </div>

        <div>
          <label className="block text-sm text-secondary-dark font-medium mb-1">
            Dimensions (cm) <span className="text-secondary-light font-normal">(Optional)</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              className={`w-full px-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black transition-all text-primary ${
                length !== '' && l <= 0 ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Length"
              value={length}
              onChange={(e) => setLength(e.target.value)}
            />
            <input
              type="number"
              className={`w-full px-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black transition-all text-primary ${
                width !== '' && w <= 0 ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Width"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
            <input
              type="number"
              className={`w-full px-4 py-3 bg-white/50 backdrop-blur-sm border rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-black transition-all text-primary ${
                height !== '' && h <= 0 ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Height"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>
          {isDimensionsInvalid && (
            <p className="mt-1 text-sm text-red-500">Dimensions must be greater than 0cm</p>
          )}
        </div>

        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-xl py-3 font-semibold mt-6 transition-colors"
        >
          Calculate Rates
        </button>
      </div>
    </form>
  );
}
