const { toPaisa, toNPR } = require('../utils/rounding');

/**
 * Equal split — distributes remainder to first member
 */
function splitEqual(totalAmount, memberIds) {
  const n = memberIds.length;
  const totalPaisa = toPaisa(totalAmount);
  const base = Math.floor(totalPaisa / n);
  const remainder = totalPaisa - base * n;
  return memberIds.map((userId, i) => ({
    userId,
    shareAmount: toNPR(base + (i < remainder ? 1 : 0))
  }));
}

/**
 * Exact split — validates sum matches total
 */
function splitExact(totalAmount, splits) {
  const sum = splits.reduce((a, s) => a + parseFloat(s.amount), 0);
  if (Math.abs(sum - totalAmount) > 0.01) {
    throw new Error(`Splits must add up to Rs. ${totalAmount}. Currently Rs. ${sum.toFixed(2)}.`);
  }
  return splits.map(s => ({ userId: s.userId, shareAmount: parseFloat(s.amount).toFixed(2) }));
}

/**
 * Percentage split — validates percentages sum to 100
 */
function splitPercentage(totalAmount, splits) {
  const sum = splits.reduce((a, s) => a + parseFloat(s.percentage), 0);
  if (Math.abs(sum - 100) > 0.01) {
    throw new Error(`Percentages must total 100%. Currently at ${sum.toFixed(1)}%.`);
  }
  const results = splits.map(s => ({
    userId: s.userId,
    percentage: parseFloat(s.percentage),
    shareAmount: toNPR(Math.floor(toPaisa(totalAmount) * parseFloat(s.percentage) / 100))
  }));
  // Fix remainder paisa to first member
  const distributed = results.reduce((a, r) => a + parseFloat(r.shareAmount), 0);
  const diff = parseFloat((totalAmount - distributed).toFixed(2));
  results[0].shareAmount = (parseFloat(results[0].shareAmount) + diff).toFixed(2);
  return results;
}

module.exports = { splitEqual, splitExact, splitPercentage };
