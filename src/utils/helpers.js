/**
 * Format Vietnamese phone number
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone number
 */
exports.formatPhone = (phone) => {
  if (!phone) return '';
  
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '');
  
  // Convert to Vietnamese format
  if (cleaned.startsWith('0')) {
    cleaned = '84' + cleaned.slice(1);
  }
  
  return cleaned;
};

/**
 * Format currency in VND
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
exports.formatCurrency = (amount) => {
  if (!amount && amount !== 0) return '0 đ';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/**
 * Parse Vietnamese currency string to number
 * @param {string} currencyString - Currency string like "2.880.000 đ"
 * @returns {number} Numeric value
 */
exports.parseCurrency = (currencyString) => {
  if (!currencyString) return 0;
  // Remove currency symbol and dots, replace comma with dot
  const cleaned = currencyString
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  return parseFloat(cleaned) || 0;
};

/**
 * Generate random string for order codes, etc.
 * @param {number} length - Length of string
 * @returns {string} Random string
 */
exports.generateRandomString = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
exports.isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate Vietnamese phone number
 * @param {string} phone - Phone to validate
 * @returns {boolean} Is valid phone
 */
exports.isValidPhone = (phone) => {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  // Vietnamese phone: 10 digits starting with 0, or 11 digits starting with 84
  return /^(0\d{9}|84\d{9,10})$/.test(cleaned);
};

/**
 * Slugify string (for URLs)
 * @param {string} str - String to slugify
 * @returns {string} Slugified string
 */
exports.slugify = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

/**
 * Calculate pagination metadata
 * @param {number} total - Total items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {object} Pagination metadata
 */
exports.getPagination = (total, page, limit) => {
  const pages = Math.ceil(total / limit);
  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
};

/**
 * Parse date range for queries
 * @param {string} startDate - Start date string
 * @param {string} endDate - End date string
 * @returns {object} Date range query object
 */
exports.parseDateRange = (startDate, endDate) => {
  const range = {};
  
  if (startDate) {
    range.$gte = new Date(startDate);
    range.$gte.setHours(0, 0, 0, 0);
  }
  
  if (endDate) {
    range.$lte = new Date(endDate);
    range.$lte.setHours(23, 59, 59, 999);
  }
  
  return Object.keys(range).length > 0 ? range : null;
};

/**
 * Extract UTM parameters from URL
 * @param {string} url - URL string
 * @returns {object} UTM parameters
 */
exports.extractUTM = (url) => {
  if (!url) return {};
  
  try {
    const urlObj = new URL(url);
    return {
      source: urlObj.searchParams.get('utm_source') || '',
      medium: urlObj.searchParams.get('utm_medium') || '',
      campaign: urlObj.searchParams.get('utm_campaign') || '',
      pageUrl: url.split('?')[0],
    };
  } catch (error) {
    return {};
  }
};

/**
 * Mask sensitive data (for logging)
 * @param {string} str - String to mask
 * @param {number} visibleChars - Number of visible characters at start and end
 * @returns {string} Masked string
 */
exports.maskString = (str, visibleChars = 3) => {
  if (!str || str.length <= visibleChars * 2) return str;
  const start = str.slice(0, visibleChars);
  const end = str.slice(-visibleChars);
  const masked = '*'.repeat(str.length - visibleChars * 2);
  return start + masked + end;
};
