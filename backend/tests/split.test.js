const { splitEqual, splitExact, splitPercentage } = require('../src/services/split.service');

describe('splitEqual', () => {
  test('3 people Rs.1000 — sum is exactly 1000', () => {
    const result = splitEqual(1000, ['a', 'b', 'c']);
    const sum = result.reduce((s, r) => s + parseFloat(r.shareAmount), 0);
    expect(sum).toBeCloseTo(1000, 2);
    expect(result).toHaveLength(3);
  });

  test('assigns remainder paisa to first member', () => {
    const result = splitEqual(100, ['a', 'b', 'c']);
    expect(parseFloat(result[0].shareAmount)).toBeCloseTo(33.34, 2);
    expect(parseFloat(result[1].shareAmount)).toBeCloseTo(33.33, 2);
    expect(parseFloat(result[2].shareAmount)).toBeCloseTo(33.33, 2);
  });

  test('single member gets 100%', () => {
    const result = splitEqual(500, ['solo']);
    expect(parseFloat(result[0].shareAmount)).toBe(500);
  });

  test('large amount Rs.9000 splits exactly', () => {
    const result = splitEqual(9000, ['a', 'b', 'c']);
    const sum = result.reduce((s, r) => s + parseFloat(r.shareAmount), 0);
    expect(sum).toBeCloseTo(9000, 2);
    expect(parseFloat(result[0].shareAmount)).toBe(3000);
  });
});

describe('splitExact', () => {
  test('valid exact split passes', () => {
    const splits = [{ userId: 'a', amount: 300 }, { userId: 'b', amount: 700 }];
    const result = splitExact(1000, splits);
    expect(parseFloat(result[0].shareAmount)).toBe(300);
    expect(parseFloat(result[1].shareAmount)).toBe(700);
  });

  test('throws if sum does not match total', () => {
    const splits = [{ userId: 'a', amount: 300 }, { userId: 'b', amount: 300 }];
    expect(() => splitExact(1000, splits)).toThrow('must add up');
  });
});

describe('splitPercentage', () => {
  test('50/30/20 split on Rs.2500 sums correctly', () => {
    const splits = [
      { userId: 'a', percentage: 50 },
      { userId: 'b', percentage: 30 },
      { userId: 'c', percentage: 20 }
    ];
    const result = splitPercentage(2500, splits);
    const sum = result.reduce((s, r) => s + parseFloat(r.shareAmount), 0);
    expect(sum).toBeCloseTo(2500, 2);
  });

  test('throws if percentages do not sum to 100', () => {
    const splits = [{ userId: 'a', percentage: 60 }, { userId: 'b', percentage: 30 }];
    expect(() => splitPercentage(1000, splits)).toThrow('must total 100%');
  });

  test('40/35/25 split on Rs.4500 sums exactly', () => {
    const splits = [
      { userId: 'a', percentage: 40 },
      { userId: 'b', percentage: 35 },
      { userId: 'c', percentage: 25 }
    ];
    const result = splitPercentage(4500, splits);
    const sum = result.reduce((s, r) => s + parseFloat(r.shareAmount), 0);
    expect(sum).toBeCloseTo(4500, 2);
  });
});
