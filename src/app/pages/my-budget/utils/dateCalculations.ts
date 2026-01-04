// src/app/pages/my-budget/utils/dateCalculations.ts

import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import weekday from 'dayjs/plugin/weekday';
import advancedFormat from 'dayjs/plugin/advancedFormat';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(isoWeek);
dayjs.extend(weekday);
dayjs.extend(advancedFormat);
dayjs.extend(isBetween);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

export const dayMap: Record<string, number> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
};

export function adjustToBusinessDay(date: dayjs.Dayjs): dayjs.Dayjs {
  const dayOfWeek = date.day();
  if (dayOfWeek === 0) {
    return date.subtract(2, 'day');
  } else if (dayOfWeek === 6) {
    return date.subtract(1, 'day');
  }
  return date;
}

function getWeeklyDates(
  day: string,
  startDate: dayjs.Dayjs,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
  businessDay?: boolean,
): dayjs.Dayjs[] {
  const isoDay = dayMap[day?.toLowerCase()];
  if (!isoDay) {
    console.error('getWeeklyDates: invalid day:', day);
    return [];
  }
  const dates: dayjs.Dayjs[] = [];

  let current = startDate.clone().isoWeekday(isoDay);
  if (current.isBefore(startDate)) {
    current = current.add(1, 'week');
  }

  while (current.isSameOrBefore(rangeEnd)) {
    if (current.isSameOrAfter(rangeStart)) {
      const finalDate = businessDay ? adjustToBusinessDay(current) : current;
      dates.push(finalDate);
    }
    current = current.add(1, 'week');
  }

  return dates;
}

function getBiweeklyDates(
  day: string,
  startDate: dayjs.Dayjs,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
  businessDay?: boolean,
): dayjs.Dayjs[] {
  const isoDay = dayMap[day?.toLowerCase()];
  if (!isoDay) {
    console.error('getBiweeklyDates: invalid day:', day);
    return [];
  }
  const dates: dayjs.Dayjs[] = [];

  let current = startDate.clone().isoWeekday(isoDay);
  if (current.isBefore(startDate)) {
    current = current.add(1, 'week');
  }

  while (current.isSameOrBefore(rangeEnd)) {
    if (current.isSameOrAfter(rangeStart)) {
      const finalDate = businessDay ? adjustToBusinessDay(current) : current;
      dates.push(finalDate);
    }
    current = current.add(2, 'week');
  }

  return dates;
}

function getMonthlyDates(
  day: string,
  startDate: dayjs.Dayjs,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
  businessDay?: boolean,
): dayjs.Dayjs[] {
  const dates: dayjs.Dayjs[] = [];
  const dayOfMonth = parseInt(day);

  if (isNaN(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
    console.error('getMonthlyDates: invalid day:', day);
    return [];
  }

  let current = startDate.clone().date(dayOfMonth);
  if (current.date() !== dayOfMonth) {
    current = current.endOf('month');
  }

  if (current.isBefore(startDate)) {
    current = current.add(1, 'month').date(dayOfMonth);
    if (current.date() !== dayOfMonth) {
      current = current.endOf('month');
    }
  }

  while (current.isSameOrBefore(rangeEnd)) {
    if (current.isSameOrAfter(rangeStart)) {
      const finalDate = businessDay ? adjustToBusinessDay(current) : current;
      dates.push(finalDate);
    }
    current = current.add(1, 'month').date(dayOfMonth);
    if (current.date() !== dayOfMonth) {
      current = current.endOf('month');
    }
  }

  return dates;
}

function getSemimonthlyDates(
  day: string,
  secondaryDay: string,
  startDate: dayjs.Dayjs,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
  businessDay?: boolean,
): dayjs.Dayjs[] {
  const dates: dayjs.Dayjs[] = [];
  const day1 = parseInt(day);
  const day2 = parseInt(secondaryDay);

  if (isNaN(day1) || day1 < 1 || day1 > 31) {
    console.error('getSemimonthlyDates: invalid day:', day);
    return [];
  }
  if (isNaN(day2) || day2 < 1 || day2 > 31) {
    console.error('getSemimonthlyDates: invalid secondaryDay:', secondaryDay);
    return [];
  }

  let currentMonth = startDate.clone().startOf('month');

  while (currentMonth.isSameOrBefore(rangeEnd)) {
    let date1 = currentMonth.date(day1);
    if (date1.date() !== day1) {
      date1 = date1.endOf('month');
    }
    if (date1.isSameOrAfter(startDate) && date1.isBetween(rangeStart, rangeEnd, 'day', '[]')) {
      const finalDate1 = businessDay ? adjustToBusinessDay(date1) : date1;
      dates.push(finalDate1);
    }

    let date2 = currentMonth.date(day2);
    if (date2.date() !== day2) {
      date2 = date2.endOf('month');
    }
    if (date2.isSameOrAfter(startDate) && date2.isBetween(rangeStart, rangeEnd, 'day', '[]')) {
      const finalDate2 = businessDay ? adjustToBusinessDay(date2) : date2;
      dates.push(finalDate2);
    }

    currentMonth = currentMonth.add(1, 'month');
  }

  return dates.sort((a, b) => a.unix() - b.unix());
}

function getEveryXDaysDates(
  x: number,
  startDate: dayjs.Dayjs,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
): dayjs.Dayjs[] {
  if (!x || x < 1) {
    console.error('getEveryXDaysDates: invalid x value:', x);
    return [];
  }

  const dates: dayjs.Dayjs[] = [];
  let current = startDate.clone();

  if (current.isBefore(rangeStart)) {
    const daysDiff = rangeStart.diff(current, 'day');
    const cycles = Math.floor(daysDiff / x);
    current = current.add(cycles * x, 'day');

    while (current.isBefore(rangeStart)) {
      current = current.add(x, 'day');
    }
  }

  while (current.isSameOrBefore(rangeEnd)) {
    dates.push(current);
    current = current.add(x, 'day');
  }

  return dates;
}

export function getRecurringDates(
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'semimonthly' | 'every_x_days',
  startDate: string,
  rangeStart: dayjs.Dayjs,
  rangeEnd: dayjs.Dayjs,
  options: {
    day?: string;
    secondaryDay?: string;
    businessDay?: boolean;
    x?: number;
  },
): dayjs.Dayjs[] {
  if (!startDate) {
    console.warn('getRecurringDates: startDate is missing, using today');
    return [];
  }

  const start = dayjs(startDate);

  if (!start.isValid()) {
    console.error('getRecurringDates: invalid startDate:', startDate);
    return [];
  }

  switch (frequency) {
    case 'weekly':
      return getWeeklyDates(options.day!, start, rangeStart, rangeEnd, options.businessDay);
    case 'biweekly':
      return getBiweeklyDates(options.day!, start, rangeStart, rangeEnd, options.businessDay);
    case 'monthly':
      return getMonthlyDates(options.day!, start, rangeStart, rangeEnd, options.businessDay);
    case 'semimonthly':
      return getSemimonthlyDates(
        options.day!,
        options.secondaryDay || '15',
        start,
        rangeStart,
        rangeEnd,
        options.businessDay,
      );
    case 'every_x_days':
      return getEveryXDaysDates(options.x!, start, rangeStart, rangeEnd);
    default:
      return [];
  }
}

export function getAnnualOccurrences(freq: string, x?: number): number {
  switch (freq) {
    case 'weekly':
      return 52;
    case 'biweekly':
      return 26;
    case 'monthly':
      return 12;
    case 'semimonthly':
      return 24;
    case 'every_x_days':
      return x ? Math.floor(365 / x) : 0;
    default:
      return 0;
  }
}
