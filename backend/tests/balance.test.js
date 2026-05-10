const { toPaisa, toNPR } = require('../src/utils/rounding');

describe('Rounding utilities', () => {
  test('toPaisa converts correctly', () => {
    expect(toPaisa(333.33)).toBe(33333);
    expect(toPaisa(1000)).toBe(100000);
    expect(toPaisa(0.01)).toBe(1);
  });

  test('toNPR converts back correctly', () => {
    expect(toNPR(100000)).toBe('1000.00');
    expect(toNPR(33333)).toBe('333.33');
  });
});
