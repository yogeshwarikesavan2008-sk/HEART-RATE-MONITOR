import { describe, expect, it } from "vitest";

import { addTap, computeBpm, summarize, zoneFor } from "@/lib/heart-rate";

describe("heart rate", () => {
  it("turns one tap per second into 60 beats per minute", () => {
    expect(computeBpm([0, 1000, 2000, 3000])).toBe(60);
  });

  it("turns two taps per second into 120 beats per minute", () => {
    expect(computeBpm([0, 500, 1000, 1500, 2000])).toBe(120);
  });

  it("shows no rate before four taps", () => {
    expect(computeBpm([0, 1000, 2000])).toBeNull();
  });

  it("starts over after a pause longer than three seconds", () => {
    expect(addTap([0, 1000, 2000], 5001)).toEqual([5001]);
    expect(addTap([0, 1000, 2000], 3000)).toEqual([0, 1000, 2000, 3000]);
  });

  it("labels under 60 low, 60 to 100 normal and over 100 high", () => {
    expect(zoneFor(59)).toBe("low");
    expect(zoneFor(60)).toBe("normal");
    expect(zoneFor(100)).toBe("normal");
    expect(zoneFor(101)).toBe("high");
  });

  it("summarizes lowest, average and highest readings", () => {
    expect(summarize([60, 70, 86])).toEqual({ min: 60, max: 86, avg: 72 });
    expect(summarize([])).toBeNull();
  });
});
