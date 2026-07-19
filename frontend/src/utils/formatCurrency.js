/**
 * Format a numeric amount as Indian Rupees (display only).
 * @param {number|string} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  const value = Number(amount);
  if (Number.isNaN(value)) return '₹0';
  return `₹${value}`;
};

export default formatCurrency;
