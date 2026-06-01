import dayjs from 'dayjs';

export function formatDate(date: string | Date, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format);
}

export function formatDateCN(date: string | Date): string {
  return dayjs(date).format('MM月DD日');
}

export function today(): string {
  return dayjs().format('YYYY-MM-DD');
}

export function daysBetween(a: string | Date, b: string | Date): number {
  return dayjs(b).diff(dayjs(a), 'day');
}

export function daysFromNow(date: string | Date): number {
  return dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day');
}

export function addDays(date: string | Date, days: number): string {
  return dayjs(date).add(days, 'day').format('YYYY-MM-DD');
}

export function isBirthdayPassedThisYear(month: number, day: number): boolean {
  const now = dayjs();
  const birthday = dayjs(`${now.year()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  return birthday.isBefore(now, 'day');
}

export function getNextBirthdayDate(month: number, day: number): Date {
  const now = dayjs();
  const thisYear = dayjs(`${now.year()}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  if (thisYear.isAfter(now, 'day')) {
    return thisYear.toDate();
  }
  return dayjs(`${now.year() + 1}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`).toDate();
}

export function isSameDay(a: string | Date, b: string | Date): boolean {
  return dayjs(a).isSame(dayjs(b), 'day');
}
