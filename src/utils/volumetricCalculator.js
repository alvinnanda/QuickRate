/**
 * Calculates volumetric weight from package dimensions.
 * @param {number} length - cm
 * @param {number} width - cm
 * @param {number} height - cm
 * @returns {number} volumetric weight in kg
 */
export function calculateVolumetricWeight(length, width, height) {
  return (length * width * height) / 6000;
}
