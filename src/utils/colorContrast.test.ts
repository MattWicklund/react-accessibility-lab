import { describe, expect, it } from 'vitest';

import {
  calculateContrastRatio,
  evaluateTextContrast,
  getTextContrastThresholds,
} from './colorContrast';

describe('calculateContrastRatio', () => {
  it('returns the maximum and minimum ratios', () => {
    expect(calculateContrastRatio('#000000', '#ffffff')).toBe(21);
    expect(calculateContrastRatio('#ffffff', '#ffffff')).toBe(1);
    expect(calculateContrastRatio('#ffffff', '#000000')).toBe(21);
  });

  it('accepts computed opaque sRGB colors and is symmetric', () => {
    expect(calculateContrastRatio('rgb(136, 136, 136)', 'rgba(255, 255, 255, 1)')).toBeCloseTo(
      3.54,
      2,
    );
    expect(calculateContrastRatio('#FFFFFF', '#888888')).toBeCloseTo(3.54, 2);
  });

  it('does not silently treat unsupported or invalid colors as passing', () => {
    for (const color of [
      'transparent',
      'rgba(0, 0, 0, 0.5)',
      '#xyz',
      'rgb(256, 0, 0)',
      'rgb(0, 0, 0, 1)',
    ]) {
      expect(calculateContrastRatio(color, '#ffffff')).toBeNull();
    }
  });
});

describe('text contrast thresholds', () => {
  it('distinguishes normal text from large regular and bold text', () => {
    expect(getTextContrastThresholds(16, 400)).toEqual({ large: false, aa: 4.5, aaa: 7 });
    expect(getTextContrastThresholds(23.99, 400).large).toBe(false);
    expect(getTextContrastThresholds(24, 400)).toEqual({ large: true, aa: 3, aaa: 4.5 });
    expect(getTextContrastThresholds(18.66, 700).large).toBe(false);
    expect(getTextContrastThresholds(18.67, 700).large).toBe(true);
    expect(getTextContrastThresholds(18.67, 600).large).toBe(false);
  });

  it('passes large text AA but not normal text for an intermediate pair', () => {
    expect(evaluateTextContrast('#888888', '#ffffff', 24, 700)).toMatchObject({
      passesAA: true,
      passesAAA: false,
    });
    expect(evaluateTextContrast('#888888', '#ffffff', 16, 400)).toMatchObject({
      passesAA: false,
      passesAAA: false,
    });
  });

  it('does not round before applying pass/fail thresholds', () => {
    // This pair displays 4.50:1, but is fractionally below 4.5:1.
    const result = evaluateTextContrast('#6d6d6d', '#efefef', 16, 400);
    expect(result?.ratio.toFixed(2)).toBe('4.50');
    expect(result?.ratio).toBeLessThan(4.5);
    expect(result?.passesAA).toBe(false);
  });

  it('returns null for unavailable measurements', () => {
    expect(evaluateTextContrast('#000000', '#ffffff', NaN, 400)).toBeNull();
    expect(evaluateTextContrast('#000000', 'transparent', 16, 400)).toBeNull();
  });
});
