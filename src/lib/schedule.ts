import type { Settings } from "./db";

type Schedule = Settings["scheduledBlocking"];

/**
 * Whether `now` falls inside the scheduled blocking window.
 * A window that crosses midnight (e.g. 22:00-06:00) belongs to the day it
 * starts on: Friday 22-06 also blocks Saturday 00:00-05:59.
 * startHour === endHour is an empty window.
 */
export function isWithinSchedule(
  schedule: Schedule | undefined,
  now: Date,
): boolean {
  if (!schedule?.enabled) return false;
  const { startHour, endHour, days } = schedule;
  const hour = now.getHours();
  const today = now.getDay();
  if (startHour < endHour) {
    return days.includes(today) && hour >= startHour && hour < endHour;
  }
  if (startHour > endHour) {
    const yesterday = (today + 6) % 7;
    return (
      (days.includes(today) && hour >= startHour) ||
      (days.includes(yesterday) && hour < endHour)
    );
  }
  return false;
}
