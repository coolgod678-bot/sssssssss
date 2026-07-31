import { describe, it, expect } from 'vitest';
import {
  normalizeAppConfig,
  DEFAULT_APP_CONFIG,
  ALL_CONTROL_KEYS,
  type DigitsAppConfig,
} from './app-config';
import { normalizeBlockOrder, isStyleVariant } from './no-code-config';

describe('normalizeAppConfig', () => {
  it('returns the default config for non-object input', () => {
    expect(normalizeAppConfig(null)).toEqual(DEFAULT_APP_CONFIG);
    expect(normalizeAppConfig(undefined)).toEqual(DEFAULT_APP_CONFIG);
    expect(normalizeAppConfig('string')).toEqual(DEFAULT_APP_CONFIG);
    expect(normalizeAppConfig(42)).toEqual(DEFAULT_APP_CONFIG);
  });

  it('returns the default config when styles and order are absent', () => {
    const result = normalizeAppConfig({});
    expect(result.styles).toEqual(DEFAULT_APP_CONFIG.styles);
    expect(result.order).toEqual(ALL_CONTROL_KEYS);
  });

  it('preserves valid style variants', () => {
    const result = normalizeAppConfig({
      styles: { tradeType: 'b', buy: 'c', symbol: 'a' },
    });
    expect(result.styles.tradeType).toBe('b');
    expect(result.styles.buy).toBe('c');
    expect(result.styles.symbol).toBe('a');
  });

  it('coerces invalid style variants back to "a"', () => {
    const result = normalizeAppConfig({
      styles: { tradeType: 'z', buy: 123, stake: null },
    });
    expect(result.styles.tradeType).toBe('a');
    expect(result.styles.buy).toBe('a');
    expect(result.styles.stake).toBe('a');
  });

  it('fills in missing style keys with "a"', () => {
    const result = normalizeAppConfig({ styles: { tick: 'b' } });
    expect(result.styles.tick).toBe('b');
    expect(result.styles.tradeType).toBe('a');
    expect(result.styles.buy).toBe('a');
  });

  it('preserves a valid block order', () => {
    const order = ['buy', 'stake', 'tradeType'];
    const result = normalizeAppConfig({ order });
    // Known keys kept in given order, then missing ones appended in default order.
    expect(result.order.slice(0, 3)).toEqual(order);
    // Every key present exactly once.
    expect(result.order).toHaveLength(ALL_CONTROL_KEYS.length);
    expect(new Set(result.order).size).toBe(ALL_CONTROL_KEYS.length);
  });

  it('drops unknown and duplicate order keys, then appends missing ones', () => {
    const result = normalizeAppConfig({
      order: ['buy', 'buy', 'notARealKey', 'stake'],
    });
    // 'buy' appears once, 'notARealKey' dropped, missing keys appended.
    expect(result.order.filter((k) => k === 'buy')).toHaveLength(1);
    expect(result.order).not.toContain('notARealKey');
    expect(result.order).toHaveLength(ALL_CONTROL_KEYS.length);
    // First two are the valid given ones.
    expect(result.order[0]).toBe('buy');
    expect(result.order[1]).toBe('stake');
  });

  it('always returns a complete config with every control key in order', () => {
    const result = normalizeAppConfig({ order: [] });
    expect(result.order).toEqual(ALL_CONTROL_KEYS);
  });
});

describe('normalizeBlockOrder (shared helper)', () => {
  it('returns all keys in default order when raw is not an array', () => {
    expect(normalizeBlockOrder(null, ALL_CONTROL_KEYS)).toEqual(ALL_CONTROL_KEYS);
    expect(normalizeBlockOrder('nope', ALL_CONTROL_KEYS)).toEqual(ALL_CONTROL_KEYS);
  });
});

describe('isStyleVariant', () => {
  it('accepts a, b, c', () => {
    expect(isStyleVariant('a')).toBe(true);
    expect(isStyleVariant('b')).toBe(true);
    expect(isStyleVariant('c')).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isStyleVariant('d')).toBe(false);
    expect(isStyleVariant('')).toBe(false);
    expect(isStyleVariant(1)).toBe(false);
    expect(isStyleVariant(null)).toBe(false);
  });
});

describe('DEFAULT_APP_CONFIG integrity', () => {
  it('has a style entry for every control key', () => {
    for (const key of ALL_CONTROL_KEYS) {
      expect(DEFAULT_APP_CONFIG.styles).toHaveProperty(key);
      expect(isStyleVariant((DEFAULT_APP_CONFIG.styles as Record<string, string>)[key])).toBe(true);
    }
  });

  it('order contains every control key exactly once', () => {
    expect(DEFAULT_APP_CONFIG.order).toEqual(ALL_CONTROL_KEYS);
    expect(new Set(DEFAULT_APP_CONFIG.order).size).toBe(ALL_CONTROL_KEYS.length);
  });

  it('satisfies the DigitsAppConfig shape (type-level smoke test)', () => {
    const cfg: DigitsAppConfig = DEFAULT_APP_CONFIG;
    expect(cfg).toBeDefined();
  });
});
