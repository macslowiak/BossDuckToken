/**
 * Utility functions for consistent number formatting across server and client
 * to prevent hydration mismatches
 */

const DEFAULT_LOCALE = 'en-US';

/**
 * Formats a number with locale-specific formatting
 * Always uses 'en-US' locale to ensure server and client render the same
 * 
 * @param value - The number to format
 * @param options - Optional Intl.NumberFormatOptions
 * @returns Formatted number string
 */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(DEFAULT_LOCALE, options).format(value);
}

/**
 * Formats a number with thousand separators (e.g., 1,234,567)
 * This is the most common use case for toLocaleString()
 * 
 * @param value - The number to format
 * @returns Formatted number string with thousand separators
 */
export function formatNumberWithCommas(value: number): string {
  return formatNumber(value);
}

/**
 * Formats a number as currency
 * 
 * @param value - The number to format
 * @param currency - Currency code (default: 'USD')
 * @returns Formatted currency string
 */
export function formatCurrency(value: number, currency: string = 'USD'): string {
  return formatNumber(value, { style: 'currency', currency });
}

/**
 * Formats a number as a percentage
 * 
 * @param value - The number to format (0-100)
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return formatNumber(value, { style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

