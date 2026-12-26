'use strict';

// 零上傳勞報單 — 100% 本機執行主程式
const el = id => document.getElementById(id);
const LANG_KEY = 'labor-receipt.language';
const PROFILE_KEY = 'labor-receipt.profile.v1';

// App-specific bilingual UI labels (zh-TW primary, en complete; other 16 locales use en for Taiwan-specific terms during Beta)
const appI18n = {
  'zh-TW': {
    appTitle: '零上傳勞報單',
    zeroUpload: '100% 本機零上傳',
    privacyTip: '所有資料僅於瀏覽器本機處理，絕不上傳伺服器',
    tabEdit: '填寫資料',
    tabPreview: 'A4 預覽與匯出',
    secTax: '金額與稅務試算',
    incomeTypeLabel: '所得類別',
    type9AShort: '執行業務',
    type9BShort: '稿費講演',
    type50Short: '兼職薪資',
    grossLabel: '給付總額（應領金額，NT$）',
    reverseBtn: '實領反推？',
    targetNetLabel: '希望實領金額（NT$）',
    applyReverseBtn: '反推應領',
    nhiExemptLabel: '免扣二代健保補充保費（如職業工會投保／附證明）',
    calcGross: '應領金額',
    calcTax: '預扣所得稅',
    calcNhi: '二代健保 2.11%',
    calcNet: '實領金額',
    secInfo: '項目與個人資料',
    projectLabel: '領款項目／專案名稱',
    periodLabel: '服務期間',
    payDateLabel: '填表／簽署日期',
    payerNameLabel: '給付單位名稱',
    payerTaxIdLabel: '統一編號（選填）',
    payeeNameLabel: '領款人姓名',
    payeeIdLabel: '身分證字號／居留證號',
    payeePhoneLabel: '聯絡電話',
    receiptNoLabel: '單據編號（選填）',
    payeeAddressLabel: '戶籍／通訊地址',
    bankNameLabel: '匯款銀行與分行',
    bankAccountLabel: '匯款帳號',
    bankAccountNameLabel: '戶名（留空同領款人）',
    notesLabel: '備註（選填）',
    rememberLabel: '記住我的常用個人資料（僅存此瀏覽器本機）',
    savedProfileBadge: '已帶入常用個資',
    expandProfileBtn: '展開修改',
    collapseProfileBtn: '收合個資',
    moreOptionalSummary: '更多選填欄位（戶名／備註）',
    newReceiptBtn: '開新單據（保留個資）',
    clearPersonalBtn: '清除本機個資',
    clearConfirmText: '清除本機已存資料與目前表單？',
    confirmYes: '確認清除',
    cancel: '取消',
    secAttach: '證件與存摺附件（防盜浮水印）',
    memOnlyNote: '僅暫存此頁，關閉即清除',
    watermarkTextLabel: '浮水印文字',
    watermarkEnableLabel: '自動加上浮水印',
    wmTile: '斜紋滿版',
    wmCenter: '中央單行',
    slotIdFront: '身分證正面',
    slotIdBack: '身分證反面',
    slotPassbook: '存摺封面',
    tapUpload: '點擊選擇或拍照',
    rotate: '旋轉',
    remove: '移除',
    secSign: '領款人手寫簽名',
    sigPlaceholder: '請在此以滑鼠或手指簽名',
    sigUndo: '撤銷一筆',
    sigClear: '清除重簽',
    sigEmpty: '尚未簽名',
    sigDone: '已套用至單據',
    btnPrint: '列印 / 存 PDF',
    btnPng: '匯出 A4 PNG',
    btnCopy: '複製摘要',
    btnShare: '分享',
    btnShareRecommend: '推薦這個零上傳工具給朋友',
    shareTip: '僅分享本工具網址，不含任何個人資料',
    mobilePreviewBtn: '預覽並匯出',
    helpTaxTitle: '台灣稅務試算規則（境內居住者）',
    helpPrivacyTitle: '零上傳隱私保證',
    helpPrivacyBody: '所有金額計算、證件防盜浮水印合成、手寫簽名與 A4 PNG／PDF 匯出皆於您的瀏覽器本機端完成，零伺服器、零帳號。身分證與存摺圖片僅暫存於分頁記憶體，絕不寫入瀏覽器本機儲存空間，關閉分頁即清除。僅在您勾選「記住常用資料」時，文字欄位才會存於本機，且可隨時一鍵清除。',
    moreTools: '更多小工具',
    toastSavedProfile: '已於本機記住常用資料',
    toastNewReceipt: '已開新單據（保留常用個資）',
    toastUndo: '復原',
    toastUndone: '已復原上一份單據',
    toastCleared: '已清除所有本機個資與表單',
    toastPngOk: '已匯出 A4 PNG 圖片',
    toastPngFail: 'PNG 匯出失敗，請重試',
    toastCopied: '已複製試算摘要',
    toastCopyFail: '無法自動複製，請手動選取',
    toastShared: '已複製乾淨的工具網址（不含個資）',
    toastWmUpdated: '已套用防盜浮水印',
    toastImgFail: '圖片讀取失敗，請改用 JPG / PNG',
    idValid: '身分證／證號格式正確',
    idWarn: '檢查碼可能不同（居留證／特殊證號仍可使用）',
    reverseDone: '已回推最小應領金額',
    wmDefault: '僅供請款使用',
    wmForPayer: '僅供 {payer} 請款使用',
    phTargetNet: '例如 30000',
    phProjectTitle: '例如：品牌視覺設計外包費用／專題講座鐘點費',
    phServicePeriod: '例如：2026/12/01–12/25',
    phPayerName: '公司／單位全銜',
    phPayerTaxId: '8 碼統編',
    phReceiptNo: '例如：LR-2026-001',
    phPayeeName: '真實姓名',
    phPayeeId: 'A123456789',
    phPayeePhone: '09xx-xxx-xxx',
    phBankName: '例如：808 玉山商業銀行',
    phBankAccount: '純數字帳號',
    phPayeeAddress: '扣繳憑單寄送地址',
    phBankAccountName: '與存摺封面相同',
    phNotes: '其他補充說明',
    phWatermarkText: '僅供 XX 公司請款使用'
  },
  en: {
    appTitle: 'Labor Receipt',
    zeroUpload: '100% Local · Zero Upload',
    privacyTip: 'Processed entirely in your browser. Nothing is uploaded.',
    tabEdit: 'Form',
    tabPreview: 'A4 Preview',
    secTax: 'Amount & Tax Calculation',
    incomeTypeLabel: 'Income Category',
    type9AShort: 'Professional',
    type9BShort: 'Royalty / Talk',
    type50Short: 'Part-Time',
    grossLabel: 'Gross Amount (NT$)',
    reverseBtn: 'Reverse from net?',
    targetNetLabel: 'Desired Net Pay (NT$)',
    applyReverseBtn: 'Calculate Gross',
    nhiExemptLabel: 'Exempt from 2.11% 2nd-gen NHI (e.g. union proof)',
    calcGross: 'Gross Amount',
    calcTax: 'Income Tax Withheld',
    calcNhi: '2nd-Gen NHI (2.11%)',
    calcNet: 'Net Payout',
    secInfo: 'Project & Payee Details',
    projectLabel: 'Project / Service Description',
    periodLabel: 'Service Period',
    payDateLabel: 'Receipt Date',
    payerNameLabel: 'Payer Organization',
    payerTaxIdLabel: 'Tax ID (optional)',
    payeeNameLabel: 'Payee Name',
    payeeIdLabel: 'National ID / ARC',
    payeePhoneLabel: 'Phone',
    receiptNoLabel: 'Receipt No. (optional)',
    payeeAddressLabel: 'Address',
    bankNameLabel: 'Bank & Branch',
    bankAccountLabel: 'Account Number',
    bankAccountNameLabel: 'Account Holder (if different)',
    notesLabel: 'Notes (optional)',
    rememberLabel: 'Remember my personal details on this device only',
    savedProfileBadge: 'Saved profile loaded',
    expandProfileBtn: 'Edit Profile',
    collapseProfileBtn: 'Collapse',
    moreOptionalSummary: 'More optional fields (Account Holder / Notes)',
    newReceiptBtn: 'New Receipt (Keep Profile)',
    clearPersonalBtn: 'Clear Local Profile',
    clearConfirmText: 'Clear saved local data and current form?',
    confirmYes: 'Clear Now',
    cancel: 'Cancel',
    secAttach: 'ID & Passbook Attachments (Watermarked)',
    memOnlyNote: 'Cleared when tab closes · never saved',
    watermarkTextLabel: 'Watermark Text',
    watermarkEnableLabel: 'Apply anti-theft watermark',
    wmTile: 'Tiled Diagonal',
    wmCenter: 'Single Center',
    slotIdFront: 'ID Front',
    slotIdBack: 'ID Back',
    slotPassbook: 'Passbook Cover',
    tapUpload: 'Choose or take photo',
    rotate: 'Rotate',
    remove: 'Remove',
    secSign: 'Handwritten Signature',
    sigPlaceholder: 'Sign here with mouse or finger',
    sigUndo: 'Undo Stroke',
    sigClear: 'Clear',
    sigEmpty: 'Not signed yet',
    sigDone: 'Applied to receipt',
    btnPrint: 'Print / Save PDF',
    btnPng: 'Export A4 PNG',
    btnCopy: 'Copy Summary',
    btnShare: 'Share',
    btnShareRecommend: 'Recommend this zero-upload tool',
    shareTip: 'Shares the clean tool link only — no personal data',
    mobilePreviewBtn: 'Preview & Export',
    helpTaxTitle: 'Taiwan Withholding Rules (Residents)',
    helpPrivacyTitle: 'Zero-Upload Privacy',
    helpPrivacyBody: 'All calculations, watermarked images, signatures, and A4 exports run locally in your browser with no server or account. ID/passbook photos stay in tab memory only (never saved to browser storage). Text fields are only stored locally if you opt in.',
    moreTools: 'More Tools',
    toastSavedProfile: 'Saved personal details locally',
    toastNewReceipt: 'Started new receipt (personal details kept)',
    toastUndo: 'Undo',
    toastUndone: 'Restored previous receipt',
    toastCleared: 'Cleared all saved personal data and form',
    toastPngOk: 'Exported A4 PNG',
    toastPngFail: 'PNG export failed. Please retry.',
    toastCopied: 'Summary copied',
    toastCopyFail: 'Could not copy automatically',
    toastShared: 'Copied clean tool URL (no personal data)',
    toastWmUpdated: 'Watermark applied',
    toastImgFail: 'Could not read image. Try JPG or PNG.',
    idValid: 'ID checksum looks valid',
    idWarn: 'Checksum differs (ARC or special ID is still allowed)',
    reverseDone: 'Calculated minimum gross amount',
    wmDefault: 'For payment verification only',
    wmForPayer: 'For {payer} payment only',
    phTargetNet: 'e.g. 30000',
    phProjectTitle: 'e.g. Brand Design / Guest Lecture Fee',
    phServicePeriod: 'e.g. 2026/12/01–12/25',
    phPayerName: 'Company / Organization name',
    phPayerTaxId: '8-digit Tax ID',
    phReceiptNo: 'e.g. LR-2026-001',
    phPayeeName: 'Full legal name',
    phPayeeId: 'A123456789',
    phPayeePhone: '09xx-xxx-xxx',
    phBankName: 'e.g. 808 E.SUN Bank',
    phBankAccount: 'Account digits only',
    phPayeeAddress: 'Mailing / tax slip address',
    phBankAccountName: 'Match passbook cover',
    phNotes: 'Additional notes',
    phWatermarkText: 'For Company X payment only'
  }
};

// Default Taiwan date YYYY-MM-DD in local timezone
function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const defaultState = () => ({
  incomeType: '9A',
  taxYear: '2026',
  gross: 30000,
  nhiExempt: false,
  projectTitle: '',
  servicePeriod: '',
  payDate: todayISO(),
  receiptNo: '',
  payerName: '',
  payerTaxId: '',
  payeeName: '',
  payeeId: '',
  payeePhone: '',
  payeeAddress: '',
  bankName: '',
  bankAccount: '',
  bankAccountName: '',
  notes: '',
  watermarkText: '僅供請款使用',
  watermarkAutoSync: true,
  watermarkEnabled: true,
  watermarkStyle: 'tile',
  rememberProfile: false,
  signatureDataUrl: ''
});

let state = defaultState();

// Sensitive image attachments remain in memory only — never persisted!
const rawAttachments = { idFront: null, idBack: null, passbook: null };
const rotations = { idFront: 0, idBack: 0, passbook: 0 };
const watermarkedImages = { idFront: null, idBack: null, passbook: null };

let toastTimer = null;
let pendingUndo = null;
let currentLang = 'zh-TW';
let profileCollapsed = false;

// Signature strokes history (each stroke = array of {x, y})
let sigStrokes = [];
let activeStroke = null;
let penColor = '#1c201e';

// Guard for site.js manual update reload
function hasUnsavedReceipt() {
  return Boolean(
    state.payeeName || state.projectTitle || state.payerName ||
    rawAttachments.idFront || rawAttachments.idBack || rawAttachments.passbook ||
    sigStrokes.length > 0
  );
}

// Language setup: Taiwan-first default (zh-TW) for labor-receipt Beta, keeping ?lang= & manual choice support
function readSavedLang() {
  try { return matchLanguage(localStorage.getItem(LANG_KEY)); } catch { return undefined; }
}
let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang')) || readSavedLang();

function resolveActiveLang() {
  if (langChoice) return langChoice;
  const primary = navigator.languages?.[0] || navigator.language || '';
  if (!primary) return 'zh-TW';
  const matched = matchLanguage(primary);
  // Default to zh-TW for Taiwan-focused tool when browser prefers zh-TW/unspecified/non-matching locale
  if (!matched || matched === 'zh-TW') return 'zh-TW';
  return matched;
}

const language = el('language');
const dialog = document.querySelector('dialog');
const SUPPORTED_UI_LANGS = ['zh-TW', 'en'];
language.add(new Option('', 'auto'));
for (const code of SUPPORTED_UI_LANGS) {
  if (messages[code]) language.add(new Option(messages[code].name, code));
}
if (langChoice && !SUPPORTED_UI_LANGS.includes(langChoice) && messages[langChoice]) {
  language.add(new Option(messages[langChoice].name, langChoice));
}

function uiText(key) {
  const dict = appI18n[currentLang] || appI18n.en;
  return dict[key] ?? appI18n['zh-TW'][key] ?? key;
}

function hideToast() {
  const node = el('toast');
  clearTimeout(toastTimer);
  pendingUndo = null;
  el('toastUndoBtn').hidden = true;
  if (typeof node.hidePopover === 'function') {
    try { node.hidePopover(); } catch {}
  }
  node.hidden = true;
}

function showToast(msg, options = {}) {
  const node = el('toast');
  const textNode = el('toastText');
  const undoBtn = el('toastUndoBtn');
  textNode.textContent = msg;
  pendingUndo = typeof options.undo === 'function' ? options.undo : null;
  undoBtn.hidden = !pendingUndo;
  node.hidden = false;
  if (typeof node.showPopover === 'function') {
    try { node.hidePopover(); } catch {}
    try { node.showPopover(); } catch {}
  }
  clearTimeout(toastTimer);
  const duration = options.duration || (pendingUndo ? 5000 : 2100);
  toastTimer = setTimeout(hideToast, duration);
}

el('toastUndoBtn').onclick = () => {
  const fn = pendingUndo;
  hideToast();
  if (fn) fn();
};

function translate() {
  currentLang = resolveActiveLang();
  const t = messages[currentLang] || messages['zh-TW'];
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.title = uiText('appTitle');
  language.options[0].textContent = t.auto;
  language.value = langChoice || 'auto';
  el('language').setAttribute('aria-label', t.language);
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  el('version').textContent = RELEASE + ' · Beta';
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text] || messages.en[node.dataset.text] || '';
  }
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = uiText(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll('[data-i18n-title]')) {
    node.title = uiText(node.dataset.i18nTitle);
  }
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) {
    node.placeholder = uiText(node.dataset.i18nPlaceholder);
  }
  updateProfileSummaryUI();
  renderCalculation();
  renderPreview();
}

language.onchange = () => {
  langChoice = matchLanguage(language.value);
  try {
    if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!langChoice) translate(); });

// Bank datalist
const bankList = el('twBankList');
for (const b of TW_BANKS) {
  const opt = document.createElement('option');
  opt.value = b;
  bankList.appendChild(opt);
}

// Local Profile Persistence (text fields ONLY; never images or signatures)
function hasSavedProfileData() {
  return Boolean(
    state.payeeName.trim() || state.payeeId.trim() ||
    state.bankName.trim() || state.bankAccount.trim() ||
    state.payeePhone.trim() || state.payeeAddress.trim()
  );
}

function formatMaskedAccount(acc) {
  const clean = String(acc || '').trim();
  if (!clean) return '';
  if (clean.length <= 4) return clean;
  return '****' + clean.slice(-4);
}

function updateProfileSummaryUI() {
  const bar = el('profileSummaryBar');
  const fieldsWrap = el('payeeProfileFields');
  const toggleBtn = el('toggleProfileEdit');
  const canCollapse = state.rememberProfile && hasSavedProfileData();
  if (!canCollapse) {
    profileCollapsed = false;
    bar.hidden = true;
    fieldsWrap.hidden = false;
    return;
  }
  const parts = [];
  if (state.payeeName.trim()) parts.push(state.payeeName.trim());
  const bankLabel = [state.bankName.trim(), formatMaskedAccount(state.bankAccount)].filter(Boolean).join(' ');
  if (bankLabel) parts.push(bankLabel);
  else if (state.payeePhone.trim()) parts.push(state.payeePhone.trim());
  el('profileSummaryText').textContent = parts.join(' · ') || '—';
  bar.hidden = false;
  fieldsWrap.hidden = profileCollapsed;
  toggleBtn.textContent = uiText(profileCollapsed ? 'expandProfileBtn' : 'collapseProfileBtn');
  toggleBtn.setAttribute('aria-expanded', String(!profileCollapsed));
}

function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    const fields = ['payeeName', 'payeeId', 'payeePhone', 'payeeAddress', 'bankName', 'bankAccount', 'bankAccountName', 'taxYear'];
    for (const f of fields) {
      if (typeof saved[f] === 'string') state[f] = saved[f];
    }
    if (typeof saved.nhiExempt === 'boolean') state.nhiExempt = saved.nhiExempt;
    state.rememberProfile = true;
    if (hasSavedProfileData()) profileCollapsed = true;
  } catch {
    try { localStorage.removeItem(PROFILE_KEY); } catch {}
  }
}

function persistProfileIfEnabled() {
  if (!state.rememberProfile) {
    try { localStorage.removeItem(PROFILE_KEY); } catch {}
    return;
  }
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({
      payeeName: state.payeeName,
      payeeId: state.payeeId,
      payeePhone: state.payeePhone,
      payeeAddress: state.payeeAddress,
      bankName: state.bankName,
      bankAccount: state.bankAccount,
      bankAccountName: state.bankAccountName,
      taxYear: state.taxYear,
      nhiExempt: state.nhiExempt
    }));
  } catch {}
}

function syncInputsFromState() {
  el('taxYear').value = state.taxYear;
  el('grossAmount').value = state.gross > 0 ? String(state.gross) : '';
  el('nhiExempt').checked = state.nhiExempt;
  el('projectTitle').value = state.projectTitle;
  el('servicePeriod').value = state.servicePeriod;
  el('payDate').value = state.payDate;
  el('receiptNo').value = state.receiptNo;
  el('payerName').value = state.payerName;
  el('payerTaxId').value = state.payerTaxId;
  el('payeeName').value = state.payeeName;
  el('payeeId').value = state.payeeId;
  el('payeePhone').value = state.payeePhone;
  el('payeeAddress').value = state.payeeAddress;
  el('bankName').value = state.bankName;
  el('bankAccount').value = state.bankAccount;
  el('bankAccountName').value = state.bankAccountName;
  el('notes').value = state.notes;
  el('watermarkText').value = state.watermarkText;
  el('watermarkEnabled').checked = state.watermarkEnabled;
  el('watermarkStyle').value = state.watermarkStyle;
  el('rememberProfile').checked = state.rememberProfile;
  for (const btn of document.querySelectorAll('[data-income-type]')) {
    const active = btn.dataset.incomeType === state.incomeType;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
}

// Compute and update live calculation ledger
function getCurrentCalc() {
  return calcReceipt({
    gross: state.gross,
    incomeType: state.incomeType,
    taxYear: state.taxYear,
    nhiExempt: state.nhiExempt
  });
}

function renderCalculation() {
  const calc = getCurrentCalc();
  const typeMeta = INCOME_TYPES[calc.incomeType];
  el('incomeTypeHint').textContent = currentLang === 'en'
    ? `${typeMeta.nameEn} — ${calc.incomeType === '50' ? `NHI ≥ $${formatTWD(calc.nhiThreshold)}, Tax ≥ $${formatTWD(calc.taxThreshold)}` : 'NHI ≥ $20,000 (2.11%), Tax > $2,000 (10%)'}`
    : `${typeMeta.nameZh}：${typeMeta.descZh}`;

  el('statGross').textContent = `NT$ ${formatTWD(calc.gross)}`;
  el('statTax').textContent = calc.tax > 0 ? `− NT$ ${formatTWD(calc.tax)}` : 'NT$ 0';
  el('statTax').classList.toggle('has-value', calc.tax > 0);
  el('statNhi').textContent = calc.nhi > 0 ? `− NT$ ${formatTWD(calc.nhi)}` : 'NT$ 0';
  el('statNhi').classList.toggle('has-value', calc.nhi > 0);
  el('statNet').textContent = `NT$ ${formatTWD(calc.net)}`;
  el('mobileNet').textContent = `NT$ ${formatTWD(calc.net)}`;
  el('statChinese').textContent = `新台幣 ${toChineseCurrency(calc.net)}`;

  const taxBadge = el('statTaxNote');
  if (calc.gross === 0) {
    taxBadge.textContent = currentLang === 'en' ? 'Enter amount' : '請輸入金額';
    taxBadge.classList.remove('is-hit');
  } else if (calc.taxApplicable) {
    taxBadge.textContent = currentLang === 'en'
      ? `≥ threshold · ${Math.round(calc.taxRate * 100)}%`
      : calc.incomeType === '50'
        ? `達 $${formatTWD(calc.taxThreshold)}，預扣 5%`
        : '稅額逾 $2,000，預扣 10%';
    taxBadge.classList.add('is-hit');
  } else {
    taxBadge.textContent = currentLang === 'en'
      ? 'Below threshold · exempt'
      : calc.incomeType === '50'
        ? `未達 $${formatTWD(calc.taxThreshold)} 免預扣`
        : '稅額未逾 $2,000 免預扣';
    taxBadge.classList.remove('is-hit');
  }

  const nhiBadge = el('statNhiNote');
  if (calc.gross === 0) {
    nhiBadge.textContent = currentLang === 'en' ? 'Enter amount' : '請輸入金額';
    nhiBadge.classList.remove('is-hit');
  } else if (calc.nhiExempt) {
    nhiBadge.textContent = currentLang === 'en' ? 'Exempt checked' : '已勾選免扣';
    nhiBadge.classList.remove('is-hit');
  } else if (calc.nhiApplicable) {
    nhiBadge.textContent = currentLang === 'en'
      ? `≥ $${formatTWD(calc.nhiThreshold)} · 2.11%`
      : `達 $${formatTWD(calc.nhiThreshold)}，扣 2.11%`;
    nhiBadge.classList.add('is-hit');
  } else {
    nhiBadge.textContent = currentLang === 'en'
      ? `< $${formatTWD(calc.nhiThreshold)} · exempt`
      : `未達 $${formatTWD(calc.nhiThreshold)} 免扣`;
    nhiBadge.classList.remove('is-hit');
  }

  // ID checksum hint (non-blocking)
  const idCheck = validateTaiwanId(state.payeeId);
  const idHint = el('payeeIdHint');
  idHint.classList.remove('is-valid', 'is-warn');
  if (idCheck.state === 'empty') {
    idHint.textContent = '';
  } else if (idCheck.state === 'valid') {
    idHint.textContent = uiText('idValid');
    idHint.classList.add('is-valid');
  } else {
    idHint.textContent = uiText('idWarn');
    idHint.classList.add('is-warn');
  }
}

function renderPreview() {
  const calc = getCurrentCalc();
  const dateStr = state.payDate || todayISO();
  el('pvPayDate').textContent = dateStr;
  el('pvSignDate').textContent = dateStr;
  el('pvReceiptNoWrap').hidden = !state.receiptNo;
  el('pvReceiptNo').textContent = state.receiptNo;
  el('pvPayerName').textContent = state.payerName || '（未填寫）';
  el('pvPayerTaxId').textContent = state.payerTaxId || '—';
  el('pvProjectTitle').textContent = state.projectTitle || '（未填寫項目名稱）';
  el('pvServicePeriod').textContent = state.servicePeriod || dateStr;

  el('pvCheck9A').classList.toggle('is-checked', calc.incomeType === '9A');
  el('pvCheck9B').classList.toggle('is-checked', calc.incomeType === '9B');
  el('pvCheck50').classList.toggle('is-checked', calc.incomeType === '50');

  el('pvGross').textContent = formatTWD(calc.gross);
  el('pvTaxYearNote').textContent = `適用 ${calc.taxYear} 年度稅法門檻（境內居住者）`;
  el('pvTax').textContent = calc.tax > 0 ? `− ${formatTWD(calc.tax)}` : '0';
  el('pvTaxDesc').textContent = calc.gross === 0 ? '尚未輸入給付金額'
    : calc.taxApplicable
      ? (calc.incomeType === '50' ? `達 ${calc.taxYear} 年門檻 $${formatTWD(calc.taxThreshold)}，預扣 5%` : '應扣稅額逾 $2,000，預扣 10%')
      : (calc.incomeType === '50' ? `未達 ${calc.taxYear} 年門檻 $${formatTWD(calc.taxThreshold)}，免預扣` : '應扣稅額未逾 $2,000，免預扣');

  el('pvNhi').textContent = calc.nhi > 0 ? `− ${formatTWD(calc.nhi)}` : '0';
  el('pvNhiDesc').textContent = calc.gross === 0 ? '尚未輸入給付金額'
    : calc.nhiExempt ? '已勾選免扣（如職業工會投保／附證明）'
    : calc.nhiApplicable ? `達門檻 $${formatTWD(calc.nhiThreshold)}，按 2.11% 四捨五入`
    : `未達門檻 $${formatTWD(calc.nhiThreshold)}，免扣補充保費`;

  el('pvDeduction').textContent = calc.totalDeduction > 0 ? `− ${formatTWD(calc.totalDeduction)}` : '0';
  el('pvNet').textContent = `NT$ ${formatTWD(calc.net)}`;
  el('pvChinese').textContent = `新台幣 ${toChineseCurrency(calc.net)}`;

  el('pvPayeeName').textContent = state.payeeName || '—';
  el('pvPayeeId').textContent = state.payeeId || '—';
  el('pvPayeePhone').textContent = state.payeePhone || '—';
  el('pvBankName').textContent = state.bankName || '—';
  el('pvBankAccountName').textContent = state.bankAccountName || state.payeeName || '—';
  el('pvBankAccount').textContent = state.bankAccount || '—';
  el('pvPayeeAddress').textContent = state.payeeAddress || '—';

  const noteNode = el('pvNotes');
  if (state.notes) {
    noteNode.hidden = false;
    noteNode.textContent = `備註：${state.notes}`;
  } else {
    noteNode.hidden = true;
    noteNode.textContent = '';
  }

  // Preview signature
  if (state.signatureDataUrl) {
    el('pvSignature').setAttribute('src', state.signatureDataUrl);
    el('pvSignature').hidden = false;
    el('pvSigEmpty').hidden = true;
  } else {
    el('pvSignature').removeAttribute('src');
    el('pvSignature').hidden = true;
    el('pvSigEmpty').hidden = false;
  }
}

// Refresh all watermarked attachment previews
async function reprocessSlot(slot) {
  const cap = slot[0].toUpperCase() + slot.slice(1);
  const thumbWrap = el('thumb' + cap);
  const thumbImg = el('imgThumb' + cap);
  const pvImg = el('pvImg' + cap);
  const pvEmpty = el('pvEmpty' + cap);

  if (!rawAttachments[slot]) {
    watermarkedImages[slot] = null;
    thumbWrap.hidden = true;
    thumbImg.removeAttribute('src');
    pvImg.removeAttribute('src');
    pvImg.hidden = true;
    pvEmpty.hidden = false;
    return;
  }
  try {
    const out = await renderWatermarkedImage(rawAttachments[slot], {
      text: state.watermarkText,
      enabled: state.watermarkEnabled,
      style: state.watermarkStyle,
      rotation: rotations[slot]
    });
    watermarkedImages[slot] = out;
    thumbImg.setAttribute('src', out);
    thumbWrap.hidden = false;
    pvImg.setAttribute('src', out);
    pvImg.hidden = false;
    pvEmpty.hidden = true;
  } catch {
    showToast(uiText('toastImgFail'));
  }
}

let wmDebounce = null;
function scheduleReprocessAll() {
  clearTimeout(wmDebounce);
  wmDebounce = setTimeout(() => {
    for (const slot of ['idFront', 'idBack', 'passbook']) {
      if (rawAttachments[slot]) reprocessSlot(slot);
    }
  }, 180);
}

// Bind attachment upload / rotate / delete controls
function bindAttachmentSlot(slot) {
  const cap = slot[0].toUpperCase() + slot.slice(1);
  const fileInput = el('file' + cap);
  const rotBtn = el('rot' + cap);
  const delBtn = el('del' + cap);

  fileInput.onchange = async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      rawAttachments[slot] = await readFileAsDataURL(file);
      rotations[slot] = 0;
      await reprocessSlot(slot);
      showToast(uiText('toastWmUpdated'));
    } catch {
      showToast(uiText('toastImgFail'));
    } finally {
      fileInput.value = '';
    }
  };
  rotBtn.onclick = async () => {
    if (!rawAttachments[slot]) return;
    rotations[slot] = (rotations[slot] + 90) % 360;
    await reprocessSlot(slot);
  };
  delBtn.onclick = () => {
    rawAttachments[slot] = null;
    rotations[slot] = 0;
    reprocessSlot(slot);
  };
}
['idFront', 'idBack', 'passbook'].forEach(bindAttachmentSlot);

// Wire text & numeric fields
const fieldBindings = [
  ['projectTitle', 'projectTitle'],
  ['servicePeriod', 'servicePeriod'],
  ['payDate', 'payDate'],
  ['receiptNo', 'receiptNo'],
  ['payerName', 'payerName'],
  ['payerTaxId', 'payerTaxId'],
  ['payeeName', 'payeeName'],
  ['payeeId', 'payeeId'],
  ['payeePhone', 'payeePhone'],
  ['payeeAddress', 'payeeAddress'],
  ['bankName', 'bankName'],
  ['bankAccount', 'bankAccount'],
  ['bankAccountName', 'bankAccountName'],
  ['notes', 'notes']
];
for (const [id, key] of fieldBindings) {
  el(id).addEventListener('input', () => {
    state[key] = el(id).value;
    if (key === 'payerName' && state.watermarkAutoSync) {
      const suggested = state.payerName.trim()
        ? uiText('wmForPayer').replace('{payer}', state.payerName.trim())
        : uiText('wmDefault');
      state.watermarkText = suggested;
      el('watermarkText').value = suggested;
      scheduleReprocessAll();
    }
    if (key === 'payeeId') renderCalculation();
    renderPreview();
    persistProfileIfEnabled();
    updateProfileSummaryUI();
  });
}

function clearReverseHint() {
  const hint = el('reverseHint');
  if (hint.textContent) hint.textContent = '';
}

el('grossAmount').addEventListener('input', () => {
  const val = Number(el('grossAmount').value);
  state.gross = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  clearReverseHint();
  renderCalculation();
  renderPreview();
});

for (const chip of document.querySelectorAll('[data-quick-amount]')) {
  chip.onclick = () => {
    state.gross = Number(chip.dataset.quickAmount);
    el('grossAmount').value = String(state.gross);
    clearReverseHint();
    renderCalculation();
    renderPreview();
  };
}

el('taxYear').onchange = () => {
  state.taxYear = el('taxYear').value;
  clearReverseHint();
  renderCalculation();
  renderPreview();
  persistProfileIfEnabled();
};

el('nhiExempt').onchange = () => {
  state.nhiExempt = el('nhiExempt').checked;
  clearReverseHint();
  renderCalculation();
  renderPreview();
  persistProfileIfEnabled();
};

for (const btn of document.querySelectorAll('[data-income-type]')) {
  btn.onclick = () => {
    state.incomeType = btn.dataset.incomeType;
    for (const b of document.querySelectorAll('[data-income-type]')) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    }
    clearReverseHint();
    renderCalculation();
    renderPreview();
  };
}

// Reverse net -> gross helper
el('toggleReverse').onclick = () => {
  const panel = el('reversePanel');
  panel.hidden = !panel.hidden;
  if (!panel.hidden) el('targetNet').focus();
};
el('applyReverse').onclick = () => {
  const target = Number(el('targetNet').value);
  const res = reverseGrossFromNet(target, {
    incomeType: state.incomeType,
    taxYear: state.taxYear,
    nhiExempt: state.nhiExempt
  });
  if (!res) {
    el('reverseHint').textContent = currentLang === 'en' ? 'Enter a positive amount.' : '請輸入大於 0 的目標實領金額';
    return;
  }
  state.gross = res.gross;
  el('grossAmount').value = String(res.gross);
  el('reverseHint').textContent = `${uiText('reverseDone')}：NT$ ${formatTWD(res.gross)}（實領 NT$ ${formatTWD(res.net)}）`;
  renderCalculation();
  renderPreview();
};

// Watermark controls
el('watermarkText').addEventListener('input', () => {
  state.watermarkAutoSync = false;
  state.watermarkText = el('watermarkText').value;
  scheduleReprocessAll();
});
el('watermarkEnabled').onchange = () => {
  state.watermarkEnabled = el('watermarkEnabled').checked;
  scheduleReprocessAll();
};
el('watermarkStyle').onchange = () => {
  state.watermarkStyle = el('watermarkStyle').value;
  scheduleReprocessAll();
};

// Remember profile, New Receipt (with Undo), & inline Clear Personal Data confirmation (zero native confirm())
el('toggleProfileEdit').onclick = () => {
  profileCollapsed = !profileCollapsed;
  updateProfileSummaryUI();
};

el('rememberProfile').onchange = () => {
  state.rememberProfile = el('rememberProfile').checked;
  persistProfileIfEnabled();
  updateProfileSummaryUI();
  if (state.rememberProfile) showToast(uiText('toastSavedProfile'));
};

el('newReceiptBtn').onclick = () => {
  const snapshot = {
    state: { ...state },
    rawAttachments: { ...rawAttachments },
    rotations: { ...rotations },
    sigStrokes: sigStrokes.map(s => ({ color: s.color, points: s.points.map(p => ({ ...p })) }))
  };
  const fresh = defaultState();
  state = {
    ...fresh,
    taxYear: state.taxYear,
    nhiExempt: state.nhiExempt,
    payeeName: state.payeeName,
    payeeId: state.payeeId,
    payeePhone: state.payeePhone,
    payeeAddress: state.payeeAddress,
    bankName: state.bankName,
    bankAccount: state.bankAccount,
    bankAccountName: state.bankAccountName,
    rememberProfile: state.rememberProfile,
    watermarkText: uiText('wmDefault'),
    watermarkAutoSync: true
  };
  rawAttachments.idFront = rawAttachments.idBack = rawAttachments.passbook = null;
  rotations.idFront = rotations.idBack = rotations.passbook = 0;
  ['idFront', 'idBack', 'passbook'].forEach(reprocessSlot);
  sigStrokes = [];
  redrawSignature();
  syncInputsFromState();
  clearReverseHint();
  if (state.rememberProfile && hasSavedProfileData()) profileCollapsed = true;
  updateProfileSummaryUI();
  renderCalculation();
  renderPreview();
  showToast(uiText('toastNewReceipt'), {
    undo: () => {
      state = { ...snapshot.state };
      Object.assign(rawAttachments, snapshot.rawAttachments);
      Object.assign(rotations, snapshot.rotations);
      ['idFront', 'idBack', 'passbook'].forEach(reprocessSlot);
      sigStrokes = snapshot.sigStrokes;
      redrawSignature();
      syncInputsFromState();
      updateProfileSummaryUI();
      renderCalculation();
      renderPreview();
      showToast(uiText('toastUndone'));
    }
  });
};

el('clearPersonalBtn').onclick = () => {
  el('clearConfirmBox').hidden = false;
};
el('clearConfirmNo').onclick = () => {
  el('clearConfirmBox').hidden = true;
};
el('clearConfirmYes').onclick = () => {
  try { localStorage.removeItem(PROFILE_KEY); } catch {}
  state = defaultState();
  profileCollapsed = false;
  rawAttachments.idFront = rawAttachments.idBack = rawAttachments.passbook = null;
  rotations.idFront = rotations.idBack = rotations.passbook = 0;
  ['idFront', 'idBack', 'passbook'].forEach(reprocessSlot);
  sigStrokes = [];
  redrawSignature();
  syncInputsFromState();
  updateProfileSummaryUI();
  renderCalculation();
  renderPreview();
  el('clearConfirmBox').hidden = true;
  clearReverseHint();
  showToast(uiText('toastCleared'));
};

// Mobile tabs
const workspace = document.querySelector('.workspace');
function setMobileView(view) {
  workspace.dataset.mobileView = view;
  const isEdit = view === 'edit';
  el('tabEdit').classList.toggle('is-active', isEdit);
  el('tabEdit').setAttribute('aria-selected', String(isEdit));
  el('tabPreview').classList.toggle('is-active', !isEdit);
  el('tabPreview').setAttribute('aria-selected', String(!isEdit));
  if (!isEdit) window.scrollTo({ top: 0, behavior: 'auto' });
}
el('tabEdit').onclick = () => setMobileView('edit');
el('tabPreview').onclick = () => setMobileView('preview');
el('mobileQuickPreview').onclick = () => setMobileView('preview');

// Signature Pad (Pointer Events: mouse + touch + stylus)
const sigCanvas = el('signatureCanvas');
const sigCtx = sigCanvas.getContext('2d');

function canvasPoint(evt) {
  const rect = sigCanvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / Math.max(rect.width, 1)) * sigCanvas.width,
    y: ((evt.clientY - rect.top) / Math.max(rect.height, 1)) * sigCanvas.height
  };
}

function commitSignature() {
  const hasSig = sigStrokes.length > 0;
  el('sigPlaceholder').hidden = hasSig;
  el('sigStatus').textContent = hasSig ? uiText('sigDone') : uiText('sigEmpty');
  state.signatureDataUrl = hasSig ? sigCanvas.toDataURL('image/png') : '';
  renderPreview();
}

function redrawSignature() {
  sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';
  for (const stroke of sigStrokes) {
    if (!stroke.points.length) continue;
    sigCtx.strokeStyle = stroke.color;
    sigCtx.fillStyle = stroke.color;
    sigCtx.lineWidth = 4;
    if (stroke.points.length === 1) {
      sigCtx.beginPath();
      sigCtx.arc(stroke.points[0].x, stroke.points[0].y, 2.2, 0, Math.PI * 2);
      sigCtx.fill();
      continue;
    }
    sigCtx.beginPath();
    sigCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
      sigCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    sigCtx.stroke();
  }
  commitSignature();
}

sigCanvas.addEventListener('pointerdown', evt => {
  evt.preventDefault();
  sigCanvas.setPointerCapture(evt.pointerId);
  const pt = canvasPoint(evt);
  activeStroke = { color: penColor, points: [pt] };
  sigStrokes.push(activeStroke);
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';
  sigCtx.fillStyle = penColor;
  sigCtx.beginPath();
  sigCtx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
  sigCtx.fill();
  el('sigPlaceholder').hidden = true;
  el('sigStatus').textContent = uiText('sigDone');
});
sigCanvas.addEventListener('pointermove', evt => {
  if (!activeStroke) return;
  evt.preventDefault();
  const prev = activeStroke.points[activeStroke.points.length - 1];
  const curr = canvasPoint(evt);
  activeStroke.points.push(curr);
  sigCtx.strokeStyle = activeStroke.color;
  sigCtx.lineWidth = 4;
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';
  sigCtx.beginPath();
  sigCtx.moveTo(prev.x, prev.y);
  sigCtx.lineTo(curr.x, curr.y);
  sigCtx.stroke();
});
const finishStroke = () => {
  if (!activeStroke) return;
  activeStroke = null;
  commitSignature();
};
sigCanvas.addEventListener('pointerup', finishStroke);
sigCanvas.addEventListener('pointercancel', finishStroke);

el('penBlack').onclick = () => {
  penColor = '#1c201e';
  el('penBlack').classList.add('is-active');
  el('penBlue').classList.remove('is-active');
};
el('penBlue').onclick = () => {
  penColor = '#1b4079';
  el('penBlue').classList.add('is-active');
  el('penBlack').classList.remove('is-active');
};
el('sigUndo').onclick = () => {
  if (!sigStrokes.length) return;
  sigStrokes.pop();
  redrawSignature();
};
el('sigClear').onclick = () => {
  sigStrokes = [];
  redrawSignature();
};

// Export Actions
el('btnPrint').onclick = () => {
  window.print();
};

el('btnExportPng').onclick = async () => {
  const btn = el('btnExportPng');
  btn.disabled = true;
  try {
    const calc = getCurrentCalc();
    const blob = await exportReceiptPNG(state, calc, watermarkedImages);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeDate = (state.payDate || todayISO()).replace(/[^0-9-]/g, '');
    const safeName = (state.payeeName || 'receipt').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24);
    link.setAttribute('href', url);
    link.download = `勞報單_${safeName}_${safeDate}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(uiText('toastPngOk'));
  } catch {
    showToast(uiText('toastPngFail'));
  } finally {
    btn.disabled = false;
  }
};

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch { /* Fall through to legacy selection copy for file:// or non-HTTPS LAN */ }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw Error('copy failed');
}

el('btnCopySummary').onclick = async () => {
  const calc = getCurrentCalc();
  const typeMeta = INCOME_TYPES[calc.incomeType];
  const lines = [
    `【勞務報酬單試算摘要】`,
    state.projectTitle ? `項目：${state.projectTitle}` : null,
    state.payerName ? `給付單位：${state.payerName}${state.payerTaxId ? `（統編 ${state.payerTaxId}）` : ''}` : null,
    `所得類別：${calc.incomeType} ${typeMeta.nameZh}`,
    `應領金額：NT$ ${formatTWD(calc.gross)}`,
    `代扣所得稅：NT$ ${formatTWD(calc.tax)}`,
    `代扣二代健保(2.11%)：NT$ ${formatTWD(calc.nhi)}${calc.nhiExempt ? '（免扣）' : ''}`,
    `實領金額：NT$ ${formatTWD(calc.net)}（新台幣${toChineseCurrency(calc.net)}）`
  ].filter(Boolean);
  try {
    await copyText(lines.join('\n'));
    showToast(uiText('toastCopied'));
  } catch {
    showToast(uiText('toastCopyFail'));
  }
};

// Privacy-safe share button (R053): shares ONLY the clean canonical URL, never any personal data!
el('btnShare').onclick = async () => {
  const shareUrl = 'https://peterkuo.github.io/labor-receipt/';
  try {
    if (navigator.share) {
      await navigator.share({
        title: uiText('appTitle'),
        text: currentLang === 'en'
          ? 'Zero-upload Taiwan labor receipt generator (100% local)'
          : '零上傳勞報單 — 100% 本機試算二代健保與所得稅、浮水印證件與手寫簽名',
        url: shareUrl
      });
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  try {
    await copyText(shareUrl);
    showToast(uiText('toastShared'));
  } catch {
    showToast(uiText('toastCopyFail'));
  }
};

// Help Dialog
el('help').onclick = () => dialog.showModal();
dialog.addEventListener('click', evt => {
  if (evt.target === dialog) dialog.close();
});

// Initialize
loadSavedProfile();
syncInputsFromState();
translate();
