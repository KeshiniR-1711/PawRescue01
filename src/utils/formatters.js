/**
 * Formats an ISO date string or Date object into a readable short date.
 * @param {string|Date} value
 * @returns {string}
 */
export function formatShortDate(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Truncates long text cleanly with an ellipsis.
 * @param {string} text
 * @param {number} [maxLength=120]
 * @returns {string}
 */
export function truncateText(text, maxLength = 120) {
  if (typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}
