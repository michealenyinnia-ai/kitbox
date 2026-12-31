import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLoan,
  calculateTip,
  calculateDiscountTax,
  calculatePercentChange,
  calculateCompoundInterest,
  evaluateExpression,
  convertUnit,
  calculateDateDifference,
  addDaysToDate,
  analyzeText,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  calculateContrastRatio,
  estimatePasswordStrength,
  calculateBmi,
  encodeBase64Utf8,
  decodeBase64Utf8,
} from './calculations';

test('evaluateExpression handles order of operations, unary minus, and trig', () => {
  assert.equal(evaluateExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateExpression('-5 + 12'), 7);
  assert.equal(evaluateExpression('sin(90)', 'deg'), 1);
  assert.equal(evaluateExpression('sqrt(144) + 2^3'), 20);
  assert.throws(() => evaluateExpression('10 / 0'));
  assert.throws(() => evaluateExpression('(2 + 3'));
});

test('calculateLoan computes accurate monthly payment and balance reaches zero', () => {
  const result = calculateLoan({
    principal: 300000,
    downPayment: 60000,
    annualRatePercent: 6,
    years: 30,
  });
  assert.equal(result.loanAmount, 240000);
  assert.ok(Math.abs(result.monthlyPayment - 1438.92) < 0.05);
  assert.equal(result.schedule.length, 30);
  assert.ok(result.schedule[29].remainingBalance < 0.05);
});

test('money calculators compute tips, discounts, percentage change, and compounding', () => {
  const tip = calculateTip(100, 20, 4);
  assert.equal(tip.totalAmount, 120);
  assert.equal(tip.perPerson, 30);

  const disc = calculateDiscountTax(200, 25, 10);
  assert.equal(disc.afterDiscount, 150);
  assert.equal(disc.finalTotal, 165);

  const pct = calculatePercentChange(80, 100);
  assert.equal(pct.diff, 20);
  assert.equal(pct.percent, 25);

  const compound = calculateCompoundInterest(1000, 100, 0, 1);
  assert.equal(compound.futureValue, 2200);
  assert.equal(compound.totalInterest, 0);
});

test('unit converter converts length, temperature, and data storage accurately', () => {
  assert.ok(Math.abs(convertUnit('length', 1, 'km', 'm') - 1000) < 1e-6);
  assert.ok(Math.abs(convertUnit('temperature', 0, 'c', 'f') - 32) < 1e-6);
  assert.ok(Math.abs(convertUnit('temperature', 212, 'f', 'c') - 100) < 1e-6);
  assert.ok(Math.abs(convertUnit('data', 1, 'gb', 'mb') - 1024) < 1e-6);
});

test('date difference and day addition work across year boundaries', () => {
  const diff = calculateDateDifference('2026-01-01', '2026-01-11');
  assert.ok(diff);
  assert.equal(diff.totalDays, 10);
  assert.equal(addDaysToDate('2026-12-28', 5), '2027-01-02');
});

test('text analysis, color contrast, and password strength return expected metrics', () => {
  const stats = analyzeText('Hello world. How are you?\n\nFine thanks!');
  assert.equal(stats.words, 7);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);

  assert.deepEqual(hexToRgb('#2563EB'), { r: 37, g: 99, b: 235 });
  assert.equal(rgbToHex(37, 99, 235), '#2563EB');
  assert.equal(rgbToHsl(255, 0, 0).h, 0);
  assert.ok(calculateContrastRatio('#000000', '#FFFFFF') > 20.9);
  assert.equal(estimatePasswordStrength('abc').score, 1);
  assert.equal(estimatePasswordStrength('V9$kP!2xQ#8mL@5z').score, 4);
});

test('calculateBmi computes category and healthy range correctly', () => {
  const res = calculateBmi(180, 72);
  assert.ok(res);
  assert.ok(Math.abs(res.bmi - 22.22) < 0.05);
  assert.equal(res.category, 'Healthy Weight');
  assert.equal(calculateBmi(0, 70), null);
});

test('UTF-8 safe Base64 encode and decode round-trips international characters', () => {
  const original = 'Kitbox · café · 日本語';
  const encoded = encodeBase64Utf8(original);
  assert.equal(decodeBase64Utf8(encoded), original);
});
