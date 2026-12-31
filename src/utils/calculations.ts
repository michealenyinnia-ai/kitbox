// Safe pure-TypeScript calculation and conversion utilities (zero eval)

export interface LoanInput {
  principal: number;
  downPayment: number;
  annualRatePercent: number;
  years: number;
}

export interface AmortizationYear {
  year: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface LoanResult {
  loanAmount: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortizationYear[];
}

export function calculateLoan(input: LoanInput): LoanResult {
  const loanAmount = Math.max(0, input.principal - Math.max(0, input.downPayment));
  const months = Math.max(1, Math.round(input.years * 12));
  const monthlyRate = Math.max(0, input.annualRatePercent) / 100 / 12;

  let monthlyPayment = 0;
  if (loanAmount > 0) {
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyPayment = (loanAmount * (monthlyRate * factor)) / (factor - 1);
    }
  }

  let balance = loanAmount;
  const schedule: AmortizationYear[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= months; m++) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, Math.max(0, monthlyPayment - interest));
    balance = Math.max(0, balance - principalPart);
    yearInterest += interest;
    yearPrincipal += principalPart;

    if (m % 12 === 0 || m === months) {
      schedule.push({
        year: Math.ceil(m / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        remainingBalance: balance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const totalPayment = monthlyPayment * months;
  const totalInterest = Math.max(0, totalPayment - loanAmount);

  return {
    loanAmount,
    monthlyPayment,
    totalPayment,
    totalInterest,
    schedule,
  };
}

export interface TipResult {
  tipAmount: number;
  totalAmount: number;
  perPerson: number;
  tipPerPerson: number;
}

export function calculateTip(bill: number, tipPercent: number, people: number): TipResult {
  const safeBill = Math.max(0, bill);
  const safeTip = Math.max(0, tipPercent);
  const safePeople = Math.max(1, Math.round(people));
  const tipAmount = safeBill * (safeTip / 100);
  const totalAmount = safeBill + tipAmount;
  return {
    tipAmount,
    totalAmount,
    perPerson: totalAmount / safePeople,
    tipPerPerson: tipAmount / safePeople,
  };
}

export function calculateDiscountTax(price: number, discountPercent: number, taxPercent: number) {
  const safePrice = Math.max(0, price);
  const safeDiscount = Math.min(100, Math.max(0, discountPercent));
  const safeTax = Math.max(0, taxPercent);
  const discountAmount = safePrice * (safeDiscount / 100);
  const afterDiscount = safePrice - discountAmount;
  const taxAmount = afterDiscount * (safeTax / 100);
  const finalTotal = afterDiscount + taxAmount;
  return { discountAmount, afterDiscount, taxAmount, finalTotal };
}

export function calculatePercentChange(fromValue: number, toValue: number) {
  const diff = toValue - fromValue;
  const percent = fromValue === 0 ? null : (diff / Math.abs(fromValue)) * 100;
  return { diff, percent };
}

export function calculateCompoundInterest(
  initial: number,
  monthlyContribution: number,
  annualRatePercent: number,
  years: number
) {
  const months = Math.max(0, Math.round(years * 12));
  const monthlyRate = Math.max(0, annualRatePercent) / 100 / 12;
  let balance = Math.max(0, initial);
  let totalContributed = balance;

  for (let m = 0; m < months; m++) {
    balance = balance * (1 + monthlyRate) + Math.max(0, monthlyContribution);
    totalContributed += Math.max(0, monthlyContribution);
  }

  return {
    futureValue: balance,
    totalContributed,
    totalInterest: Math.max(0, balance - totalContributed),
  };
}

// Safe mathematical expression parser (Shunting-yard + RPN evaluator)
type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: string }
  | { type: 'func'; value: string }
  | { type: 'paren'; value: '(' | ')' };

const PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '^': 3,
  'u-': 4,
};

const RIGHT_ASSOC = new Set(['^', 'u-']);

export function evaluateExpression(raw: string, angleMode: 'deg' | 'rad' = 'deg'): number {
  const cleaned = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '')
    .toLowerCase();

  if (!cleaned) {
    throw new Error('Enter an expression');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      while (i < cleaned.length && ((cleaned[i] >= '0' && cleaned[i] <= '9') || cleaned[i] === '.')) {
        numStr += cleaned[i++];
      }
      const value = Number(numStr);
      if (!Number.isFinite(value)) throw new Error('Invalid number');
      tokens.push({ type: 'number', value });
      continue;
    }

    if (ch >= 'a' && ch <= 'z') {
      let ident = '';
      while (i < cleaned.length && cleaned[i] >= 'a' && cleaned[i] <= 'z') {
        ident += cleaned[i++];
      }
      if (ident === 'pi') {
        tokens.push({ type: 'number', value: Math.PI });
      } else if (ident === 'e') {
        tokens.push({ type: 'number', value: Math.E });
      } else if (['sin', 'cos', 'tan', 'sqrt', 'ln', 'log', 'abs'].includes(ident)) {
        tokens.push({ type: 'func', value: ident });
      } else {
        throw new Error(`Unknown function: ${ident}`);
      }
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    if (ch === '%') {
      tokens.push({ type: 'op', value: '/' });
      tokens.push({ type: 'number', value: 100 });
      i++;
      continue;
    }

    if (['+', '-', '*', '/', '^'].includes(ch)) {
      const prev = tokens[tokens.length - 1];
      const isUnaryMinus =
        ch === '-' && (!prev || prev.type === 'op' || prev.type === 'func' || (prev.type === 'paren' && prev.value === '('));
      tokens.push({ type: 'op', value: isUnaryMinus ? 'u-' : ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected symbol: ${ch}`);
  }

  const output: Token[] = [];
  const ops: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'func') {
      ops.push(token);
    } else if (token.type === 'op') {
      while (ops.length > 0) {
        const top = ops[ops.length - 1];
        if (top.type === 'func') {
          output.push(ops.pop()!);
        } else if (
          top.type === 'op' &&
          ((!RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] >= PRECEDENCE[token.value]) ||
            (RIGHT_ASSOC.has(token.value) && PRECEDENCE[top.value] > PRECEDENCE[token.value]))
        ) {
          output.push(ops.pop()!);
        } else {
          break;
        }
      }
      ops.push(token);
    } else if (token.type === 'paren' && token.value === '(') {
      ops.push(token);
    } else if (token.type === 'paren' && token.value === ')') {
      let foundLeft = false;
      while (ops.length > 0) {
        const top = ops.pop()!;
        if (top.type === 'paren' && top.value === '(') {
          foundLeft = true;
          break;
        }
        output.push(top);
      }
      if (!foundLeft) throw new Error('Mismatched parentheses');
      if (ops.length > 0 && ops[ops.length - 1].type === 'func') {
        output.push(ops.pop()!);
      }
    }
  }

  while (ops.length > 0) {
    const top = ops.pop()!;
    if (top.type === 'paren') throw new Error('Mismatched parentheses');
    output.push(top);
  }

  const stack: number[] = [];
  const toRad = (v: number) => (angleMode === 'deg' ? (v * Math.PI) / 180 : v);

  for (const token of output) {
    if (token.type === 'number') {
      stack.push(token.value);
    } else if (token.type === 'op') {
      if (token.value === 'u-') {
        const a = stack.pop();
        if (a === undefined) throw new Error('Invalid expression');
        stack.push(-a);
      } else {
        const b = stack.pop();
        const a = stack.pop();
        if (a === undefined || b === undefined) throw new Error('Invalid expression');
        if (token.value === '+') stack.push(a + b);
        else if (token.value === '-') stack.push(a - b);
        else if (token.value === '*') stack.push(a * b);
        else if (token.value === '/') {
          if (b === 0) throw new Error('Cannot divide by zero');
          stack.push(a / b);
        } else if (token.value === '^') stack.push(Math.pow(a, b));
      }
    } else if (token.type === 'func') {
      const a = stack.pop();
      if (a === undefined) throw new Error('Invalid function input');
      if (token.value === 'sin') stack.push(Math.sin(toRad(a)));
      else if (token.value === 'cos') stack.push(Math.cos(toRad(a)));
      else if (token.value === 'tan') stack.push(Math.tan(toRad(a)));
      else if (token.value === 'sqrt') {
        if (a < 0) throw new Error('Square root of negative');
        stack.push(Math.sqrt(a));
      } else if (token.value === 'ln') {
        if (a <= 0) throw new Error('Logarithm input must be > 0');
        stack.push(Math.log(a));
      } else if (token.value === 'log') {
        if (a <= 0) throw new Error('Logarithm input must be > 0');
        stack.push(Math.log10(a));
      } else if (token.value === 'abs') stack.push(Math.abs(a));
    }
  }

  if (stack.length !== 1 || !Number.isFinite(stack[0])) {
    throw new Error('Invalid expression');
  }

  return Math.abs(stack[0]) < 1e-12 ? 0 : Number(stack[0].toPrecision(12));
}

// Unit Conversions
export type UnitGroupId = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'speed' | 'data' | 'time';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBase: number;
}

export const UNIT_GROUPS: Record<UnitGroupId, { label: string; units: UnitDefinition[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: 0.001 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: 0.01 },
      { id: 'm', label: 'Meters', symbol: 'm', toBase: 1 },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: 1000 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: 0.0254 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: 0.3048 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: 0.9144 },
      { id: 'mi', label: 'Miles', symbol: 'mi', toBase: 1609.344 },
    ],
  },
  weight: {
    label: 'Weight',
    units: [
      { id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: 0.000001 },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: 0.001 },
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: 1 },
      { id: 't', label: 'Metric Tonnes', symbol: 't', toBase: 1000 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: 0.028349523125 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', toBase: 0.45359237 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: 1 },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: 1 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: 1 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meters', symbol: 'm²', toBase: 1 },
      { id: 'sqkm', label: 'Square Kilometers', symbol: 'km²', toBase: 1_000_000 },
      { id: 'sqft', label: 'Square Feet', symbol: 'ft²', toBase: 0.09290304 },
      { id: 'acre', label: 'Acres', symbol: 'ac', toBase: 4046.8564224 },
      { id: 'ha', label: 'Hectares', symbol: 'ha', toBase: 10_000 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { id: 'ml', label: 'Milliliters', symbol: 'mL', toBase: 0.001 },
      { id: 'l', label: 'Liters', symbol: 'L', toBase: 1 },
      { id: 'cup', label: 'US Cups', symbol: 'cup', toBase: 0.2365882365 },
      { id: 'pt', label: 'US Pints', symbol: 'pt', toBase: 0.473176473 },
      { id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: 3.785411784 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'mps', label: 'Meters / sec', symbol: 'm/s', toBase: 1 },
      { id: 'kph', label: 'Kilometers / hr', symbol: 'km/h', toBase: 1 / 3.6 },
      { id: 'mph', label: 'Miles / hr', symbol: 'mph', toBase: 0.44704 },
      { id: 'kn', label: 'Knots', symbol: 'kn', toBase: 0.514444444 },
    ],
  },
  data: {
    label: 'Data Storage',
    units: [
      { id: 'b', label: 'Bytes', symbol: 'B', toBase: 1 },
      { id: 'kb', label: 'Kilobytes (KB)', symbol: 'KB', toBase: 1024 },
      { id: 'mb', label: 'Megabytes (MB)', symbol: 'MB', toBase: 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes (GB)', symbol: 'GB', toBase: 1024 ** 3 },
      { id: 'tb', label: 'Terabytes (TB)', symbol: 'TB', toBase: 1024 ** 4 },
    ],
  },
  time: {
    label: 'Time',
    units: [
      { id: 'sec', label: 'Seconds', symbol: 's', toBase: 1 },
      { id: 'min', label: 'Minutes', symbol: 'min', toBase: 60 },
      { id: 'hr', label: 'Hours', symbol: 'hr', toBase: 3600 },
      { id: 'day', label: 'Days', symbol: 'd', toBase: 86400 },
      { id: 'wk', label: 'Weeks', symbol: 'wk', toBase: 604800 },
    ],
  },
};

export function convertUnit(group: UnitGroupId, value: number, fromId: string, toId: string): number {
  if (!Number.isFinite(value)) return 0;
  if (fromId === toId) return value;

  if (group === 'temperature') {
    let celsius = value;
    if (fromId === 'f') celsius = ((value - 32) * 5) / 9;
    else if (fromId === 'k') celsius = value - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return (celsius * 9) / 5 + 32;
    if (toId === 'k') return celsius + 273.15;
    return celsius;
  }

  const units = UNIT_GROUPS[group].units;
  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return 0;
  return (value * fromUnit.toBase) / toUnit.toBase;
}

// Date Calculations
export function calculateDateDifference(startIso: string, endIso: string) {
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }
  const [a, b] = start <= end ? [start, end] : [end, start];
  const msPerDay = 86400000;
  const totalDays = Math.round((b.getTime() - a.getTime()) / msPerDay);

  let businessDays = 0;
  const cursor = new Date(a);
  while (cursor < b) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) businessDays++;
    cursor.setDate(cursor.getDate() + 1);
  }

  let years = b.getFullYear() - a.getFullYear();
  let months = b.getMonth() - a.getMonth();
  let days = b.getDate() - a.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(b.getFullYear(), b.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  return {
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainingDays: totalDays % 7,
    businessDays,
    years,
    months,
    days,
    hours: totalDays * 24,
  };
}

export function addDaysToDate(isoDate: string, daysToAdd: number): string | null {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setDate(date.getDate() + Math.trunc(daysToAdd));
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Text Analysis
export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingMinutes: number;
  speakingMinutes: number;
}

export function analyzeText(text: string): TextStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s+/g, '').length;
  const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;
  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / 225)),
    speakingMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / 140)),
  };
}

// Color utilities & WCAG contrast
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.trim().replace(/^#/, '');
  const full = normalized.length === 3
    ? normalized.split('').map((c) => c + c).join('')
    : normalized;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function calculateContrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const l1 = relativeLuminance(a.r, a.g, a.b);
  const l2 = relativeLuminance(b.r, b.g, b.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Password strength estimator
export function estimatePasswordStrength(password: string): { label: string; score: number; entropyBits: number } {
  if (!password) return { label: 'Empty', score: 0, entropyBits: 0 };
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  const entropyBits = Math.round(password.length * Math.log2(Math.max(2, pool)));
  if (entropyBits < 36) return { label: 'Weak', score: 1, entropyBits };
  if (entropyBits < 60) return { label: 'Fair', score: 2, entropyBits };
  if (entropyBits < 85) return { label: 'Strong', score: 3, entropyBits };
  return { label: 'Very Strong', score: 4, entropyBits };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export interface BmiResult {
  bmi: number;
  category: 'Underweight' | 'Healthy Weight' | 'Overweight' | 'Obesity';
  healthyMinKg: number;
  healthyMaxKg: number;
}

export function calculateBmi(heightCm: number, weightKg: number): BmiResult | null {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) {
    return null;
  }
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  let category: BmiResult['category'] = 'Healthy Weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Healthy Weight';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obesity';

  return {
    bmi,
    category,
    healthyMinKg: 18.5 * heightM * heightM,
    healthyMaxKg: 24.9 * heightM * heightM,
  };
}

export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(input: string): string {
  const binary = atob(input.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
