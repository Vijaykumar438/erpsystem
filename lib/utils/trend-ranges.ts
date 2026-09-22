import dayjs, { Dayjs } from 'dayjs';

export type TrendRange = '2h' | '1d' | '7d' | '15d' | '1m' | '3m';

export const TREND_RANGE_OPTIONS: Array<{ value: TrendRange; label: string }> = [
  { value: '2h', label: 'Last 2 Hours' },
  { value: '1d', label: 'Last 1 Day' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '15d', label: 'Last 15 Days' },
  { value: '1m', label: 'Last 1 Month' },
  { value: '3m', label: 'Last 3 Months' },
];

export function getTrendRangeLabel(range: TrendRange) {
  return TREND_RANGE_OPTIONS.find(option => option.value === range)?.label || 'Selected Range';
}

export function getTrendRangeStart(range: TrendRange, now: Dayjs = dayjs()) {
  switch (range) {
    case '2h':
      return now.subtract(2, 'hour');
    case '1d':
      return now.subtract(1, 'day');
    case '7d':
      return now.subtract(7, 'day');
    case '15d':
      return now.subtract(15, 'day');
    case '1m':
      return now.subtract(1, 'month');
    case '3m':
      return now.subtract(3, 'month');
    default:
      return now.subtract(7, 'day');
  }
}

export function isHourlyTrendRange(range: TrendRange) {
  return range === '2h' || range === '1d';
}

export function getTrendAxisLabel(date: string | Date, range: TrendRange) {
  const value = dayjs(date);
  return isHourlyTrendRange(range) ? value.format('HH:mm') : value.format('MMM DD');
}