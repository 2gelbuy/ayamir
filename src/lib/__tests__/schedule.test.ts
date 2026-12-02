import { describe, expect, it } from "vitest";
import { isWithinSchedule } from "../schedule";

// 2026-12-04 is a Friday (getDay() === 5).
const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 30);
const schedule = (startHour: number, endHour: number, days: number[]) => ({
  enabled: true,
  startHour,
  endHour,
  days,
});

describe("isWithinSchedule", () => {
  it("is off when disabled or missing", () => {
    expect(isWithinSchedule(undefined, at(4, 10))).toBe(false);
    expect(
      isWithinSchedule({ ...schedule(9, 17, [5]), enabled: false }, at(4, 10)),
    ).toBe(false);
  });

  it("blocks inside a same-day window on a listed day", () => {
    const s = schedule(9, 17, [1, 2, 3, 4, 5]);
    expect(isWithinSchedule(s, at(4, 9))).toBe(true);
    expect(isWithinSchedule(s, at(4, 16))).toBe(true);
    expect(isWithinSchedule(s, at(4, 17))).toBe(false);
    expect(isWithinSchedule(s, at(4, 8))).toBe(false);
    expect(isWithinSchedule(s, at(5, 10))).toBe(false); // Saturday
  });

  it("blocks an overnight window on both sides of midnight", () => {
    const s = schedule(22, 6, [5]); // Friday night
    expect(isWithinSchedule(s, at(4, 22))).toBe(true); // Fri 22:30
    expect(isWithinSchedule(s, at(5, 2))).toBe(true); // Sat 02:30
    expect(isWithinSchedule(s, at(5, 6))).toBe(false); // Sat 06:30
    expect(isWithinSchedule(s, at(4, 21))).toBe(false); // Fri 21:30
    expect(isWithinSchedule(s, at(4, 2))).toBe(false); // Fri 02:30: Thu not listed
  });

  it("wraps Saturday night into Sunday morning", () => {
    const s = schedule(23, 5, [6]);
    expect(isWithinSchedule(s, at(6, 1))).toBe(true); // Sun 01:30
  });

  it("treats equal start and end as an empty window", () => {
    expect(isWithinSchedule(schedule(8, 8, [5]), at(4, 8))).toBe(false);
  });
});
