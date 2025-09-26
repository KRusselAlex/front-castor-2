export const formatPrice = (price) => {
  if (!price && price !== 0) return "N/A";
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
}; 