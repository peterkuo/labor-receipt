'use strict';

// Pure Taiwan labor remuneration tax & 2nd-gen NHI calculation engine.
// Default rules apply to ROC residents (境內居住之個人). Zero DOM dependencies.
const TAX_RULES = {
  '2026': {
    label: '2026 (115)',
    nhiRate: 0.0211,
    nhiFeeThreshold: 20000,       // 9A / 9B single payment >= 20,000
    nhiSalaryThreshold: 29500,    // 50 part-time salary >= 2026 min wage 29,500
    taxFeeRate: 0.10,             // 9A / 9B withholding rate
    taxFeeMinTax: 2000,           // Exempt when withholding tax <= 2,000 (i.e. > 2,000 required)
    taxSalaryRate: 0.05,          // 50 non-fixed salary withholding rate
    taxSalaryThreshold: 90501     // 50 non-fixed salary single payment >= 90,501
  },
  '2025': {
    label: '2025 (114)',
    nhiRate: 0.0211,
    nhiFeeThreshold: 20000,
    nhiSalaryThreshold: 28590,    // 2025 min wage 28,590
    taxFeeRate: 0.10,
    taxFeeMinTax: 2000,
    taxSalaryRate: 0.05,
    taxSalaryThreshold: 88501     // 2025 non-fixed salary threshold
  }
};

const INCOME_TYPES = {
  '9A': { code: '9A', nameZh: '執行業務所得', nameEn: 'Professional Fee (9A)', descZh: '設計、攝影、顧問、工程外包等' },
  '9B': { code: '9B', nameZh: '稿費／演講費', nameEn: 'Royalty / Lecture (9B)', descZh: '稿費、版稅、專題演講鐘點費（全年 18 萬免稅額）' },
  '50': { code: '50', nameZh: '兼職薪資所得', nameEn: 'Part-Time Salary (50)', descZh: '臨時工、活動工讀、助教、授課鐘點費' }
};

const TW_BANKS = [
  '004 臺灣銀行', '005 臺灣土地銀行', '006 合作金庫商業銀行', '007 第一商業銀行',
  '008 華南商業銀行', '009 彰化商業銀行', '011 上海商業儲蓄銀行', '012 台北富邦商業銀行',
  '013 國泰世華商業銀行', '016 高雄銀行', '017 兆豐國際商業銀行', '021 花旗(台灣)銀行',
  '048 王道商業銀行', '050 臺灣中小企業銀行', '052 渣打國際商業銀行', '053 台中商業銀行',
  '054 京城商業銀行', '081 匯豐(台灣)商業銀行', '102 華泰商業銀行', '103 臺灣新光商業銀行',
  '108 陽信商業銀行', '118 板信商業銀行', '147 三信商業銀行', '700 中華郵政',
  '803 聯邦商業銀行', '805 遠東國際商業銀行', '806 元大商業銀行', '807 永豐商業銀行',
  '808 玉山商業銀行', '809 凱基商業銀行', '810 星展(台灣)商業銀行', '812 台新國際商業銀行',
  '816 安泰商業銀行', '822 中國信託商業銀行', '824 連線商業銀行(LINE Bank)', '826 樂天國際商業銀行'
];

function formatTWD(value) {
  const n = Math.round(Number(value) || 0);
  return n.toLocaleString('en-US');
}

function calcReceipt(input = {}) {
  const grossRaw = Number(input.gross);
  const gross = Number.isFinite(grossRaw) && grossRaw > 0 ? Math.floor(grossRaw) : 0;
  const type = Object.hasOwn(INCOME_TYPES, input.incomeType) ? input.incomeType : '9A';
  const year = Object.hasOwn(TAX_RULES, String(input.taxYear)) ? String(input.taxYear) : '2026';
  const rule = TAX_RULES[year];
  const nhiExempt = Boolean(input.nhiExempt);

  let nhiThreshold = type === '50' ? rule.nhiSalaryThreshold : rule.nhiFeeThreshold;
  let nhiApplicable = false;
  let nhi = 0;
  let nhiReason = 'below';

  if (gross === 0) {
    nhiReason = 'zero';
  } else if (nhiExempt) {
    nhiReason = 'exempt';
  } else if (gross >= nhiThreshold) {
    nhiApplicable = true;
    // NHI Act: rounded to the nearest integer NT$ (四捨五入)
    nhi = Math.round(gross * rule.nhiRate);
    nhiReason = 'applied';
  }

  let taxRate = type === '50' ? rule.taxSalaryRate : rule.taxFeeRate;
  let taxThreshold = type === '50' ? rule.taxSalaryThreshold : 20000;
  let taxApplicable = false;
  let tax = 0;
  let taxReason = 'below';

  if (gross === 0) {
    taxReason = 'zero';
  } else if (type === '50') {
    if (gross >= rule.taxSalaryThreshold) {
      taxApplicable = true;
      tax = Math.floor(gross * rule.taxSalaryRate);
      taxReason = 'applied';
    }
  } else {
    // Income tax withholding standard: exempt if withholding tax <= NT$2,000
    const candidate = Math.floor(gross * rule.taxFeeRate);
    if (candidate > rule.taxFeeMinTax) {
      taxApplicable = true;
      tax = candidate;
      taxReason = 'applied';
    }
  }

  const totalDeduction = nhi + tax;
  const net = Math.max(0, gross - totalDeduction);

  return {
    gross,
    incomeType: type,
    taxYear: year,
    nhiRate: rule.nhiRate,
    nhiThreshold,
    nhiExempt,
    nhiApplicable,
    nhi,
    nhiReason,
    taxRate,
    taxThreshold,
    taxApplicable,
    tax,
    taxReason,
    totalDeduction,
    net
  };
}

// Find the smallest integer gross amount whose resulting net pay >= targetNet.
// Uses binary search on a generous upper bound, then scans near threshold discontinuities.
function reverseGrossFromNet(targetNetInput, options = {}) {
  const target = Math.floor(Number(targetNetInput));
  if (!Number.isFinite(target) || target <= 0) return null;
  const opts = { incomeType: options.incomeType, taxYear: options.taxYear, nhiExempt: options.nhiExempt };
  // Quick exact check: if target itself has no deductions, return target directly.
  if (calcReceipt({ ...opts, gross: target }).net === target) {
    return calcReceipt({ ...opts, gross: target });
  }
  const hiBound = Math.ceil(target / 0.85) + 5000;
  let best = null;
  let exact = null;
  // Walk upward from target to hiBound? Bounded range is small for typical fees; use smart narrow bands.
  // Because deductions jump upward at thresholds (20000, 20010, 28590/29500, 88501/90501),
  // piecewise-linear search over each continuous bracket finds the exact match in O(1).
  const year = Object.hasOwn(TAX_RULES, String(opts.taxYear)) ? String(opts.taxYear) : '2026';
  const rule = TAX_RULES[year];
  const type = Object.hasOwn(INCOME_TYPES, opts.incomeType) ? opts.incomeType : '9A';
  const cuts = [0, rule.nhiFeeThreshold, 20010, rule.nhiSalaryThreshold, rule.taxSalaryThreshold, hiBound + 1]
    .filter((v, i, a) => v >= target && v <= hiBound + 1 && a.indexOf(v) === i)
    .sort((a, b) => a - b);
  const starts = [target, ...cuts];

  for (let i = 0; i < starts.length - 1; i++) {
    const loStart = starts[i];
    const hiEnd = starts[i + 1] - 1;
    if (loStart > hiEnd) continue;
    const rateCheck = calcReceipt({ ...opts, gross: loStart });
    const effRate = (rateCheck.nhiApplicable ? rule.nhiRate : 0) + (rateCheck.taxApplicable ? (type === '50' ? rule.taxSalaryRate : rule.taxFeeRate) : 0);
    const est = Math.min(hiEnd, Math.max(loStart, Math.floor(target / (1 - effRate))));
    for (let g = Math.max(loStart, est - 5); g <= Math.min(hiEnd, est + 8); g++) {
      const r = calcReceipt({ ...opts, gross: g });
      if (r.net === target) { exact = r; break; }
      if (r.net > target && (!best || r.net < best.net || (r.net === best.net && r.gross < best.gross))) {
        best = r;
      }
    }
    if (exact) break;
  }
  return exact || best || calcReceipt({ ...opts, gross: Math.ceil(target / 0.8789) });
}

// Convert non-negative integer NT$ to Taiwan formal uppercase Chinese currency string.
function toChineseCurrency(amount) {
  const n = Math.floor(Number(amount));
  if (!Number.isFinite(n) || n <= 0) return '零元整';
  const digits = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
  const units = ['', '拾', '佰', '仟'];
  const sections = ['', '萬', '億', '兆'];

  const str = String(n);
  const groups = [];
  for (let i = str.length; i > 0; i -= 4) {
    groups.unshift(str.slice(Math.max(0, i - 4), i));
  }

  let out = '';
  let zeroPending = false;
  for (let g = 0; g < groups.length; g++) {
    const group = groups[g].padStart(4, '0');
    const secIdx = groups.length - 1 - g;
    let groupText = '';
    let groupHasNonZero = false;
    let innerZero = false;

    for (let i = 0; i < 4; i++) {
      const d = Number(group[i]);
      if (d === 0) {
        if (groupHasNonZero) innerZero = true;
      } else {
        if (!groupHasNonZero && out && (zeroPending || group[0] === '0')) {
          out += '零';
          zeroPending = false;
        }
        if (innerZero) {
          groupText += '零';
          innerZero = false;
        }
        groupText += digits[d] + units[3 - i];
        groupHasNonZero = true;
      }
    }
    if (groupHasNonZero) {
      out += groupText + (sections[secIdx] || '');
      if (group[3] === '0') zeroPending = true;
    } else if (out) {
      zeroPending = true;
    }
  }
  return (out || '零') + '元整';
}

// Non-blocking Taiwan National ID / New-style ARC checksum check.
function validateTaiwanId(raw) {
  const id = String(raw || '').trim().toUpperCase();
  if (!id) return { state: 'empty' };
  const letterMap = {
    A:10, B:11, C:12, D:13, E:14, F:15, G:16, H:17, I:34, J:18, K:19, L:20, M:21,
    N:22, O:35, P:23, Q:24, R:25, S:26, T:27, U:28, V:29, W:32, X:30, Y:31, Z:33
  };
  if (/^[A-Z][1289]\d{8}$/.test(id)) {
    const code = letterMap[id[0]];
    const weights = [1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1];
    const nums = [Math.floor(code / 10), code % 10, ...id.slice(1).split('').map(Number)];
    const sum = nums.reduce((acc, v, i) => acc + v * weights[i], 0);
    return { state: sum % 10 === 0 ? 'valid' : 'warn' };
  }
  return { state: 'warn' };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_RULES,
    INCOME_TYPES,
    TW_BANKS,
    formatTWD,
    calcReceipt,
    reverseGrossFromNet,
    toChineseCurrency,
    validateTaiwanId
  };
}
