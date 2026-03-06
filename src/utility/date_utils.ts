/**
 * Converts a local date to UTC format.
 * @param {Date} date - The local date to convert.
 * @returns {string} - The date in UTC format (ISO string).
 */
 export function convertLocalToUTC(date:any) {
    if (!(date instanceof Date)) {
      throw new Error("Invalid date object");
    }
    return date.toISOString();
  }
 
  /**
   * Converts a UTC date string to a local date object.
   * @param {string} utcDateString - The UTC date string (ISO format).
   * @returns {Date} - The local date object.
   */
  export function convertUTCToLocal(utcDateString:any) {
    if (typeof utcDateString !== "string") {
      throw new Error("Invalid UTC date string");
    }
    const date = new Date(utcDateString);
    if (isNaN(date.getTime())) {
      throw new Error("Invalid UTC date string");
    }
    return date;
  }
 
  /**
   * Gets the current date in UTC format.
   * @returns {string} - The current date in UTC format (ISO string).
   */
  export function getCurrentUTCDate() {
    return new Date().toISOString();
  }
 
  /**
   * Formats a UTC date string to a human-readable local date string.
   * @param {string} utcDateString - The UTC date string (ISO format).
   * @param {string} locale - The locale to format the date (e.g., "en-US").
   * @param {Object} options - Options for Intl.DateTimeFormat.
   * @returns {string} - The formatted local date string.
   */
  export function formatUTCDateToLocal(utcDateString:any, locale = "en-US", options = {}) {
    const date = convertUTCToLocal(utcDateString);
    return new Intl.DateTimeFormat(locale, options).format(date);
  }
 
  /**
   * Adds a specified number of days to a UTC date string.
   * @param {string} utcDateString - The UTC date string (ISO format).
   * @param {number} days - The number of days to add.
   * @returns {string} - The new date in UTC format (ISO string).
   */
  function addDaysToUTCDate(utcDateString:any, days:any) {
    const date = convertUTCToLocal(utcDateString);
    date.setDate(date.getDate() + days);
    return date.toISOString();
  }
 
  /**
   * Compares two UTC date strings.
   * @param {string} utcDateString1 - The first UTC date string (ISO format).
   * @param {string} utcDateString2 - The second UTC date string (ISO format).
   * @returns {number} - Returns 1 if date1 > date2, -1 if date1 < date2, 0 if equal.
   */
  export function compareUTCDates(utcDateString1:any, utcDateString2:any) {
    const date1 = convertUTCToLocal(utcDateString1);
    const date2 = convertUTCToLocal(utcDateString2);
    if (date1 > date2) return 1;
    if (date1 < date2) return -1;
    return 0;
  }
 
 