import { addDays, endOfDay, format, startOfDay, subDays } from "date-fns";

export function todayStart() {
  return startOfDay(new Date());
}

export function todayEnd() {
  return endOfDay(new Date());
}

export function dateKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function daysAgo(count: number) {
  return subDays(todayStart(), count);
}

export function daysFromNow(count: number) {
  return addDays(todayStart(), count);
}
