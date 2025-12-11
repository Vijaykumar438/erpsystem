// Time format conversion utilities
// Convert between mm:ss format and decimal minutes

/**
 * Convert decimal minutes to mm:ss format string
 * @param decimalMinutes - Time in decimal minutes (e.g., 1.5 = 1 min 30 sec)
 * @returns String in mm:ss format (e.g., "1:30")
 */
export function decimalMinutesToMMSS(decimalMinutes: number | null | undefined): string {
  if (decimalMinutes === null || decimalMinutes === undefined || isNaN(decimalMinutes)) {
    return '';
  }
  
  const totalSeconds = Math.round(decimalMinutes * 60);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Convert mm:ss format string to decimal minutes
 * @param mmssString - Time in mm:ss format (e.g., "1:30")
 * @returns Decimal minutes (e.g., 1.5)
 */
export function mmssToDecimalMinutes(mmssString: string | null | undefined): number | null {
  if (!mmssString || typeof mmssString !== 'string') {
    return null;
  }
  
  const parts = mmssString.split(':');
  if (parts.length !== 2) {
    return null;
  }
  
  const minutes = parseInt(parts[0], 10);
  const seconds = parseInt(parts[1], 10);
  
  if (isNaN(minutes) || isNaN(seconds)) {
    return null;
  }
  
  return minutes + (seconds / 60);
}

/**
 * Validate mm:ss format string
 * @param mmssString - Time string to validate
 * @returns true if valid mm:ss format
 */
export function isValidMMSS(mmssString: string): boolean {
  if (!mmssString || typeof mmssString !== 'string') {
    return false;
  }
  
  const parts = mmssString.split(':');
  if (parts.length !== 2) {
    return false;
  }
  
  const minutes = parseInt(parts[0], 10);
  const seconds = parseInt(parts[1], 10);
  
  return !isNaN(minutes) && !isNaN(seconds) && minutes >= 0 && seconds >= 0 && seconds < 60;
}

/**
 * Convert mm:ss format string to seconds (for storage in database)
 * @param mmssString - Time in mm:ss format (e.g., "1:30" or "0:28")
 * @returns Total seconds (e.g., "1:30" = 90, "0:28" = 28)
 */
export function mmssToSeconds(mmssString: string | null | undefined): number | null {
  if (!mmssString || typeof mmssString !== 'string') {
    return null;
  }
  
  const parts = mmssString.split(':');
  if (parts.length !== 2) {
    return null;
  }
  
  const minutes = parseInt(parts[0], 10);
  const seconds = parseInt(parts[1], 10);
  
  if (isNaN(minutes) || isNaN(seconds) || minutes < 0 || seconds < 0 || seconds >= 60) {
    return null;
  }
  
  return minutes * 60 + seconds;
}

/**
 * Convert seconds to mm:ss format string (for display)
 * @param seconds - Time in seconds (e.g., 90 or 28.5)
 * @returns String in mm:ss format (e.g., "1:30" or "0:28")
 */
export function secondsToMmss(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || isNaN(seconds)) {
    return '';
  }
  
  const totalSeconds = Math.round(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

