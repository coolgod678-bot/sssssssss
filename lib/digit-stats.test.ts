import { describe, it, expect } from 'vitest';
import { pipSizeFromPip, getLastDigit, computeDigitStats, updateDigitStats } from './digit-stats';

describe('pipSizeFromPip', () => {
  it('returns 0 for pip >= 1', () => {
    expect(pipSizeFromPip(1)).toBe(0);
    expect(pipSizeFromPip(10)).toBe(0);
    expect(pipSizeFromPip(100)).toBe(0);
  });

  it('returns 0 for integers without a decimal point', () => {
    // Numbers like 0 represented as "0" have no dot.
    expect(pipSizeFromPip(0)).toBe(0);
  });

  it('counts decimal places for fractional pips', () => {
    expect(pipSizeFromPip(0.1)).toBe(1);
    expect(pipSizeFromPip(0.01)).toBe(2);
    expect(pipSizeFromPip(0.001)).toBe(3);
    expect(pipSizeFromPip(0.0001)).toBe(4);
  });
});

describe('getLastDigit', () => {
  it('extracts the last decimal digit at the given pip size', () => {
    expect(getLastDigit(123.456, 3)).toBe(6);
    expect(getLastDigit(123.456, 2)).toBe(6); // "123.46" -> 6 (rounds)
    expect(getLastDigit(1.23, 2)).toBe(3);
  });

  it('respects trailing zeros that JS would otherwise drop', () => {
    // 876.50 with pipSize 2 formats to "876.50" -> last digit 0
    expect(getLastDigit(876.5, 2)).toBe(0);
    // 876.5 with pipSize 1 formats to "876.5" -> last digit 5
    expect(getLastDigit(876.5, 1)).toBe(5);
  });

  it('handles whole numbers with pipSize 0', () => {
    expect(getLastDigit(42, 0)).toBe(2);
    expect(getLastDigit(7, 0)).toBe(7);
  });

  it('returns a digit in 0-9', () => {
    for (let i = 0; i < 100; i++) {
      const d = getLastDigit(Math.random() * 1000, 2);
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThanOrEqual(9);
    }
  });
});

describe('computeDigitStats', () => {
  it('counts occurrences of each last digit', () => {
    // pipSize 2: 1.00->0, 1.01->1, 1.02->2, ..., 1.09->9
    const prices = [1.0, 1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07, 1.08, 1.09];
    const stats = computeDigitStats(prices, 2);
    expect(stats.totalTicks).toBe(10);
    expect(stats.counts).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  });

  it('computes percentages out of 100', () => {
    const prices = [1.0, 1.0, 1.01]; // digits: 0, 0, 1
    const stats = computeDigitStats(prices, 2);
    expect(stats.counts[0]).toBe(2);
    expect(stats.counts[1]).toBe(1);
    // 2/3 * 100 ≈ 66.666...
    expect(stats.percentages[0]).toBeCloseTo(66.666, 1);
    expect(stats.percentages[1]).toBeCloseTo(33.333, 1);
  });

  it('returns zeros for an empty price array', () => {
    const stats = computeDigitStats([], 2);
    expect(stats.totalTicks).toBe(0);
    expect(stats.counts).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(stats.percentages.every((p) => p === 0)).toBe(true);
  });

  it('always returns 10 buckets', () => {
    const stats = computeDigitStats([1.23], 2);
    expect(stats.counts).toHaveLength(10);
    expect(stats.percentages).toHaveLength(10);
  });
});

describe('updateDigitStats', () => {
  it('appends a new price to the window', () => {
    const result = updateDigitStats([1, 2, 3], 4, 100);
    expect(result).toEqual([1, 2, 3, 4]);
  });

  it('drops the oldest price when the window is full', () => {
    const result = updateDigitStats([1, 2, 3], 4, 3);
    expect(result).toEqual([2, 3, 4]);
  });

  it('does not mutate the input array', () => {
    const input = [1, 2, 3];
    updateDigitStats(input, 4, 3);
    expect(input).toEqual([1, 2, 3]);
  });
});
