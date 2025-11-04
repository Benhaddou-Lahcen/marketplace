import { addDays, differenceInDays, isAfter, isBefore } from 'date-fns';
import parseISO from 'date-fns/parseISO';

export const calculateDaysBetween = (startDate: Date, endDate: Date): number => {
  return differenceInDays(endDate, startDate) + 1;
};

export const isDateRangeAvailable = (
  startDate: Date,
  endDate: Date,
  unavailabilities: { startDate: Date; endDate: Date }[]
): boolean => {
  return !unavailabilities.some(
    (unavail) =>
      !(isAfter(startDate, unavail.endDate) || isBefore(endDate, unavail.startDate))
  );
};

export const addDepositReleaseDelay = (endDate: Date, days: number = 2): Date => {
  return addDays(endDate, days);
};
