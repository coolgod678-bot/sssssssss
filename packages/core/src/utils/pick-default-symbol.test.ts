import { describe, it, expect } from 'vitest';
import { pickDefaultSymbol } from './pick-default-symbol';
import type { ActiveSymbol } from '../types';

function makeSymbol(overrides: Partial<ActiveSymbol> & { underlying_symbol: string }): ActiveSymbol {
  return {
    exchange_is_open: 1,
    is_trading_suspended: 0,
    market: 'synthetic_index',
    pip_size: 2,
    subgroup: 'continuous',
    submarket: 'random_index',
    trade_count: 100,
    underlying_symbol_name: overrides.underlying_symbol,
    underlying_symbol_type: 'stock',
    ...overrides,
  };
}

describe('pickDefaultSymbol', () => {
  it('throws on an empty symbol list', () => {
    expect(() => pickDefaultSymbol([])).toThrow('No active symbols available');
  });

  it('returns the preferred symbol when it is open', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: 'R_100' }),
      makeSymbol({ underlying_symbol: 'R_50' }),
    ];
    expect(pickDefaultSymbol(symbols, 'R_50').underlying_symbol).toBe('R_50');
  });

  it('ignores a preferred symbol that is closed and falls through', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: 'R_100', submarket: 'random_index' }),
      makeSymbol({ underlying_symbol: 'R_50', exchange_is_open: 0 }),
    ];
    // R_50 is closed, so preferredSymbol is skipped; R_100 is open random_index
    expect(pickDefaultSymbol(symbols, 'R_50').underlying_symbol).toBe('R_100');
  });

  it('prefers 1HZ100V when open (priority 3)', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: 'R_75', submarket: 'random_index' }),
      makeSymbol({ underlying_symbol: '1HZ100V', submarket: 'random_index' }),
    ];
    expect(pickDefaultSymbol(symbols).underlying_symbol).toBe('1HZ100V');
  });

  it('falls back to the first open random_index symbol when 1HZ100V is closed (priority 4)', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: '1HZ100V', exchange_is_open: 0 }),
      makeSymbol({ underlying_symbol: 'R_100', submarket: 'random_index' }),
      makeSymbol({ underlying_symbol: 'R_50', submarket: 'random_index' }),
    ];
    expect(pickDefaultSymbol(symbols).underlying_symbol).toBe('R_100');
  });

  it('falls back to the first open major_pairs symbol (priority 5)', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: '1HZ100V', exchange_is_open: 0, submarket: 'random_index' }),
      makeSymbol({ underlying_symbol: 'frxEURUSD', submarket: 'major_pairs' }),
    ];
    expect(pickDefaultSymbol(symbols).underlying_symbol).toBe('frxEURUSD');
  });

  it('falls back to any major_pairs symbol even if closed (priority 6)', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: '1HZ100V', exchange_is_open: 0, submarket: 'random_index' }),
      makeSymbol({ underlying_symbol: 'frxEURUSD', submarket: 'major_pairs', exchange_is_open: 0 }),
    ];
    expect(pickDefaultSymbol(symbols).underlying_symbol).toBe('frxEURUSD');
  });

  it('absolute fallback returns the first symbol (priority 7)', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: 'WEIRD', exchange_is_open: 0, submarket: 'other' }),
    ];
    expect(pickDefaultSymbol(symbols).underlying_symbol).toBe('WEIRD');
  });

  it('preferred symbol wins over 1HZ100V', () => {
    const symbols = [
      makeSymbol({ underlying_symbol: '1HZ100V' }),
      makeSymbol({ underlying_symbol: 'R_10' }),
    ];
    expect(pickDefaultSymbol(symbols, 'R_10').underlying_symbol).toBe('R_10');
  });
});
