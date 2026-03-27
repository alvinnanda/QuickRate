import React, { useState } from 'react';

export default function ServiceCard({ rate, isRecommended }) {
  const [imgError, setImgError] = useState(false);
  const formatCurrency = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(number);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} className="text-yellow-400">★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} className="text-yellow-400">★</span>); // Simplified half star for text
      } else {
        stars.push(<span key={i} className="text-gray-300">★</span>);
      }
    }
    return stars;
  };

  const badgeClass = isRecommended 
    ? "absolute -top-3 -right-3 bg-black text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg"
    : "";

  const cardClass = isRecommended
    ? "relative bg-white/80 backdrop-blur-lg border-2 border-black shadow-xl rounded-2xl p-5"
    : "relative bg-white/70 backdrop-blur-lg border border-white/30 shadow-md rounded-2xl p-5";

  return (
    <div className={cardClass}>
      {isRecommended && (
        <div className={badgeClass}>
          Recommended
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-inner p-2 border border-gray-100 shrink-0">
            {imgError ? (
              <div className="w-full h-full rounded-lg bg-gray-100 text-secondary-dark flex items-center justify-center text-2xl font-bold">
                {rate.courierName.charAt(0)}
              </div>
            ) : (
              <img 
                src={rate.courierLogo} 
                alt={`${rate.courierName} logo`} 
                className="max-w-full max-h-full object-contain"
                onError={() => setImgError(true)}
              />
            )}
          </div>
          <div>
            <h3 className="font-bold text-lg text-primary">{rate.courierName}</h3>
            <div className="flex items-center gap-1 text-sm">
              <span className="flex text-xs">{renderStars(rate.courierRating)}</span>
              <span className="text-secondary-dark ml-1">{rate.courierRating.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:items-end w-full sm:w-auto">
          <div className="flex flex-col sm:items-end w-full">
            <span className="text-xs font-semibold text-secondary-light uppercase tracking-wider mb-1">
              {rate.serviceType.replace('_', ' ')}
            </span>
            <div className="text-2xl font-bold text-primary whitespace-nowrap">
              {formatCurrency(rate.finalPrice)}
            </div>
            
            {rate.discountPercent > 0 && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-secondary line-through decoration-red-500">
                  {formatCurrency(rate.basePrice)}
                </span>
                <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-md">
                  Save {rate.discountPercent}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center gap-2 text-secondary-dark">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span className="font-medium">Est. Arrival: {rate.estimatedDays}</span>
          </div>
          {rate.usesVolumetric && (
            <div className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-md font-medium border border-yellow-200">
              Using volumetric weight ({rate.volumetricWeight.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 1 })} kg)
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
