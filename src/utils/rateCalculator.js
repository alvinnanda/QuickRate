import { calculateVolumetricWeight } from './volumetricCalculator.js';

/**
 * Calculates shipping rates for all couriers and services.
 * @param {number} weightGram - actual weight in grams
 * @param {number} length - cm (0 if not filled)
 * @param {number} width - cm (0 if not filled)
 * @param {number} height - cm (0 if not filled)
 * @param {Array} couriers - list of couriers from couriers.json
 * @returns {Array} list of ShippingRate sorted by lowest finalPrice
 */
export function calculateRate(weightGram, length, width, height, couriers) {
  const actualWeightKg = Math.max(500, weightGram) / 1000;
  const volumetricWeight =
    length && width && height
      ? calculateVolumetricWeight(length, width, height)
      : 0;
  // Minimum load calculated as 0.5kg (500gr) to keep minimal rate in thousands
  const effectiveWeight = Math.max(0.5, actualWeightKg, volumetricWeight);

  const rates = [];

  for (const courier of couriers) {
    for (const service of courier.services) {
      const basePrice = service.basePricePerKg * effectiveWeight;
      const finalPrice = basePrice * (1 - service.discountPercent / 100);

      rates.push({
        courierId: courier.id,
        courierName: courier.name,
        courierLogo: courier.logo,
        courierRating: courier.rating,
        serviceType: service.serviceType,
        estimatedDays: service.estimatedDays,
        actualWeight: actualWeightKg,
        volumetricWeight: volumetricWeight,
        effectiveWeight: effectiveWeight,
        basePrice,
        discountPercent: service.discountPercent,
        finalPrice,
        usesVolumetric: volumetricWeight > actualWeightKg,
      });
    }
  }

  rates.sort((a, b) => a.finalPrice - b.finalPrice);
  return rates;
}

/**
 * Gets the fastest estimated days from "X-Y days" or "X days" string
 * @param {string} str - estimated days string
 * @returns {number} minimum days number
 */
function getMinDays(str) {
  if (!str) return Infinity;
  const match = str.match(/\d+/);
  return match ? parseInt(match[0], 10) : Infinity;
}

/**
 * Determines the best recommendation from the rates list.
 * Score is calculated from a combination of lowest rate (normalized) and highest rating (normalized).
 * Lower score is better.
 * @param {Array} rates - list of ShippingRate
 * @returns {object|null} rate with the best score, or null if rates is empty
 */
export function determineRecommendation(rates) {
  if (!rates || rates.length === 0) return null;
  if (rates.length === 1) return rates[0];

  const minPrice = Math.min(...rates.map((r) => r.finalPrice));
  const maxPrice = Math.max(...rates.map((r) => r.finalPrice));
  const minRating = Math.min(...rates.map((r) => r.courierRating));
  const maxRating = Math.max(...rates.map((r) => r.courierRating));
  const minDiscount = Math.min(...rates.map((r) => r.discountPercent));
  const maxDiscount = Math.max(...rates.map((r) => r.discountPercent));
  const minDays = Math.min(...rates.map((r) => getMinDays(r.estimatedDays)));
  const maxDays = Math.max(...rates.map((r) => getMinDays(r.estimatedDays)));

  const priceRange = maxPrice - minPrice;
  const ratingRange = maxRating - minRating;
  const discountRange = maxDiscount - minDiscount;
  const daysRange = maxDays - minDays;

  let bestRate = null;
  let bestScore = Infinity;

  for (const rate of rates) {
    // Normalize price: 0 = cheapest, 1 = most expensive
    const normalizedPrice = priceRange === 0 ? 0 : (rate.finalPrice - minPrice) / priceRange;
    // Normalize rating: 0 = highest rating, 1 = lowest rating (inverted)
    const normalizedRating = ratingRange === 0 ? 0 : (maxRating - rate.courierRating) / ratingRange;
    // Normalize discount: 0 = highest discount, 1 = lowest discount (inverted)
    const normalizedDiscount = discountRange === 0 ? 0 : (maxDiscount - rate.discountPercent) / discountRange;
    // Normalize days: 0 = fastest arrival, 1 = slowest arrival
    const estimatedDaysNum = getMinDays(rate.estimatedDays);
    const normalizedDays = daysRange === 0 ? 0 : (estimatedDaysNum - minDays) / daysRange;

    // Combined score: lower is better (60% price, 20% speed, 10% rating, 10% discount)
    const score = normalizedPrice * 0.60 + normalizedDays * 0.20 + normalizedRating * 0.10 + normalizedDiscount * 0.10;

    if (score < bestScore) {
      bestScore = score;
      bestRate = rate;
    }
  }

  return bestRate;
}
