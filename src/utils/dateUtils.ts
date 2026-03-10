/**
 * Convert Excel serial date number to JavaScript Date.
 * Excel epoch is January 1, 1900, but has a leap year bug (it considers 1900 a leap year).
 * The offset 25569 accounts for the difference between Excel epoch and Unix epoch.
 */
export function excelSerialToDate(serial: number): Date {
  return new Date((serial - 25569) * 86400000);
}

/**
 * Parse a date string in DD/MM/YYYY format to a Date object.
 */
export function parseDateString(dateStr: string): Date {
  if (!dateStr) return new Date();
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  return new Date(dateStr);
}

/**
 * Format a Date to a Hebrew-friendly display string.
 */
export function formatDate(date: Date): string {
  if (!(date instanceof Date) || isNaN(date.getTime())) return '';
  return date.toLocaleDateString('he-IL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

/**
 * Get month key string from a Date (YYYY-MM format).
 */
export function getMonthKey(date: Date): string {
  if (!(date instanceof Date) || isNaN(date.getTime())) return 'unknown';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Format month key (YYYY-MM) to Hebrew month name.
 */
export function formatMonthKey(key: string): string {
  const [year, month] = key.split('-');
  const monthNames = [
    'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
    'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
  ];
  const monthIndex = parseInt(month, 10) - 1;
  return `${monthNames[monthIndex]} ${year}`;
}
