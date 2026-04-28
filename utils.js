/**
 * Car Ownership Cost Calculator - Utility functions
 * 
 * Shared formatting, DOM, and helper functions used across the app.
 * No financial logic here — just utilities.
 */

/**
 * Format a number as USD currency
 * Uses Intl.NumberFormat for locale-aware formatting
 * 
 * @param {number} amount - Amount to format
 * @param {number} [decimalPlaces=0] - Number of decimal places (0 or 2)
 * @returns {string} Formatted currency string (e.g., "$30,000" or "$30,000.00")
 */
function formatCurrency(amount, currency = typeof appState !== 'undefined' ? appState.currency : 'USD', decimalPlaces = 0) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces
  }).format(amount);
}

/**
 * Format a large number in compact form (thousands abbreviated)
 * Used for chart labels and summary numbers
 * 
 * @param {number} amount - Amount to format
 * @param {string} [currency] - Currency code to use
 * @returns {string} Compact format (e.g., "$30k" for 30000, "$1,200" for 1200)
 */
function formatCompactNumber(amount, currency = typeof appState !== 'undefined' ? appState.currency : 'USD') {
  if (Math.abs(amount) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: 'compact',
      compactDisplay: 'short',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
  return formatCurrency(amount, currency);
}

/**
 * Escape HTML special characters to prevent XSS
 * Used when inserting user-provided strings into DOM
 * 
 * @param {string} str - String to escape
 * @returns {string} HTML-safe string
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Get DOM element by ID (shorthand for document.getElementById)
 * 
 * @param {string} elementId - HTML element ID
 * @returns {HTMLElement|null} Element or null if not found
 */
function getDom(elementId) {
  return document.getElementById(elementId);
}

/**
 * Create standard HTML for a badge (label with color coding)
 * Used to display car type (cash, loan, lease)
 * 
 * @param {string} type - Car type: 'cash', 'loan', or 'lease'
 * @returns {string} HTML badge element
 */
function createBadgeHtml(type) {
  const badgeClass = type === 'cash' ? 'bc' : type === 'loan' ? 'bl' : 'bp';
  return `<span class="badge ${badgeClass}">${type}</span>`;
}

/**
 * Format a number for display in a table (right-aligned, currency)
 * 
 * @param {number} amount - Amount to format
 * @returns {string} Formatted amount
 */
function formatTableValue(amount) {
  return formatCurrency(amount);
}

/**
 * Validate that a string is a positive number
 * Used for input validation
 * 
 * @param {string|number} value - Value to validate
 * @returns {number} Parsed number or 0 if invalid
 */
function parsePositiveNumber(value) {
  const parsed = parseFloat(value);
  return isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

/**
 * Create a year-month range label for chart display
 * 
 * @param {number} yearCount - Total years in comparison
 * @returns {Array<string>} Array of labels like ["Yr 1", "Yr 2", ...]
 */
function getYearLabels(yearCount) {
  return Array.from({ length: yearCount }, (_, i) => `Yr ${i + 1}`);
}

/**
 * Generate a legend entry for chart legend display
 * 
 * @param {string} label - Legend text
 * @param {string} color - Hex color for the square
 * @returns {string} HTML for a single legend item
 */
function createLegendItemHtml(label, color) {
  return `<span class="li"><span class="lsq" style="background:${color}"></span>${escapeHtml(label)}</span>`;
}

/**
 * Determine if a car name should be displayed or if default should be used
 * 
 * @param {string} name - User-provided car name
 * @param {number} carId - Car ID (used for fallback)
 * @returns {string} Either user name or "Vehicle {id}"
 */
function getDisplayName(name, carId) {
  return name.trim() ? name : `Vehicle ${carId}`;
}

/**
 * Calculate best and worst car (for highlighting in comparison)
 * 
 * @param {Array<Object>} cars - Array of car objects
 * @param {Function} metricFn - Function to extract metric from car
 * @returns {Object} {bestId, worstId, bestValue, worstValue}
 */
function findExtremeValues(cars, metricFn) {
  if (cars.length === 0) {
    return { bestId: null, worstId: null, bestValue: 0, worstValue: 0 };
  }
  
  const values = cars.map(car => ({
    id: car.id,
    value: metricFn(car)
  }));
  
  const min = Math.min(...values.map(v => v.value));
  const max = Math.max(...values.map(v => v.value));
  
  return {
    bestId: values.find(v => v.value === min)?.id || null,
    worstId: values.find(v => v.value === max)?.id || null,
    bestValue: min,
    worstValue: max
  };
}

/**
 * Pluralize a word based on count
 * Used in display text ("1 year" vs "5 years")
 * 
 * @param {number} count - Count
 * @param {string} word - Word to pluralize
 * @returns {string} "word" or "words" depending on count
 */
function pluralize(count, word) {
  return count === 1 ? word : word + 's';
}

/**
 * Clear all children from a DOM element
 * 
 * @param {HTMLElement} element - Element to empty
 */
function clearElement(element) {
  if (element) {
    element.innerHTML = '';
  }
}

/**
 * Show or hide an element by setting display property
 * 
 * @param {HTMLElement} element - Element to toggle
 * @param {boolean} isVisible - True to show, false to hide
 */
function setElementVisibility(element, isVisible) {
  if (element) {
    element.style.display = isVisible ? 'block' : 'none';
  }
}
