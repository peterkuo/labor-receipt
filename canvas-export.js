'use strict';

// Client-side Canvas watermarked image compositor & A4 (1240 x 1754 @ 150 DPI) PNG renderer.
// 100% local, zero external libraries.

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error('Failed to decode image'));
    img.setAttribute('src', src);
  });
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resize and stamp a tiled/single anti-theft watermark directly onto a local canvas image.
 * Returns a JPEG data URL kept in memory only (never uploaded or saved).
 */
async function renderWatermarkedImage(rawDataUrl, options = {}) {
  const img = await loadImageElement(rawDataUrl);
  const rotation = ((Number(options.rotation) || 0) % 360 + 360) % 360;
  const maxSide = 1200;
  const swap = rotation === 90 || rotation === 270;
  const origW = swap ? img.naturalHeight : img.naturalWidth;
  const origH = swap ? img.naturalWidth : img.naturalHeight;
  const scale = Math.min(1, maxSide / Math.max(origW, origH, 1));
  const width = Math.max(1, Math.round(origW * scale));
  const height = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  const drawW = swap ? height : width;
  const drawH = swap ? width : height;
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const text = String(options.text || '').trim();
  const enabled = options.enabled !== false && text.length > 0;
  const style = options.style === 'center' ? 'center' : 'tile';

  if (enabled) {
    const fontFamily = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (style === 'center') {
      const fontSize = Math.max(18, Math.round(Math.min(width, height) * 0.085));
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-0.32);
      ctx.font = `700 ${fontSize}px ${fontFamily}`;
      ctx.lineWidth = Math.max(2, fontSize * 0.12);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.fillStyle = 'rgba(35, 38, 36, 0.34)';
      ctx.strokeText(text, 0, 0);
      ctx.fillText(text, 0, 0);
    } else {
      const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.052));
      ctx.font = `700 ${fontSize}px ${fontFamily}`;
      const metrics = ctx.measureText(text);
      const stepX = Math.max(metrics.width + fontSize * 2.1, width * 0.36);
      const stepY = Math.max(fontSize * 3.1, height * 0.23);
      const diag = Math.hypot(width, height);
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-0.42);
      ctx.lineWidth = Math.max(1.5, fontSize * 0.08);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fillStyle = 'rgba(35, 38, 36, 0.26)';
      let row = 0;
      for (let y = -diag / 2; y <= diag / 2; y += stepY) {
        const offset = (row % 2) * (stepX / 2);
        for (let x = -diag / 2 - stepX; x <= diag / 2 + stepX; x += stepX) {
          ctx.strokeText(text, x + offset, y);
          ctx.fillText(text, x + offset, y);
        }
        row++;
      }
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/jpeg', 0.88);
}

function drawFittedImage(ctx, img, x, y, w, h, pad = 6) {
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;
  const ratio = Math.min(innerW / img.naturalWidth, innerH / img.naturalHeight);
  const drawW = img.naturalWidth * ratio;
  const drawH = img.naturalHeight * ratio;
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function wrapTextLines(ctx, text, maxWidth) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      continue;
    }
    const test = line + ch;
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line || !lines.length) lines.push(line);
  return lines;
}

/**
 * Draw a crisp, print-ready A4 (1240 x 1754 px @ 150 DPI) Taiwan Labor Receipt PNG.
 */
async function exportReceiptPNG(state, calc, images) {
  const W = 1240;
  const H = 1754;
  const M = 68; // outer margin
  const CW = W - M * 2; // 1104 content width
  const font = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
  const mono = 'ui-monospace, "Cascadia Mono", "SFMono-Regular", Consolas, monospace';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Crisp paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const ink = '#1f2321';
  const muted = '#59615c';
  const border = '#2f3532';
  const softLine = '#b7b9b2';
  const shade = '#f4f3ee';

  const setText = (size, weight = 400, color = ink, fam = font) => {
    ctx.font = `${weight} ${size}px ${fam}`;
    ctx.fillStyle = color;
  };
  const cellBox = (x, y, w, h, fill) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x, y, w, h);
  };

  let y = 58;

  // Header Title
  setText(38, 700, ink);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('勞 務 報 酬 單', W / 2, y + 20);

  setText(16, 400, muted);
  ctx.textAlign = 'right';
  const dateStr = state.payDate || new Date().toISOString().slice(0, 10);
  ctx.fillText(`填表日期：${dateStr}`, M + CW, y + 8);
  if (state.receiptNo) {
    ctx.fillText(`單據編號：${state.receiptNo}`, M + CW, y + 32);
  }
  ctx.textAlign = 'left';
  ctx.fillText('零上傳本機生成', M, y + 32);
  y += 62;

  // Top thick rule
  ctx.fillStyle = ink;
  ctx.fillRect(M, y, CW, 3);
  y += 14;

  // Row 1: Payer Unit + Tax ID
  const payerH = 54;
  cellBox(M, y, 160, payerH, shade);
  cellBox(M + 160, y, 540, payerH);
  cellBox(M + 700, y, 150, payerH, shade);
  cellBox(M + 850, y, CW - 850, payerH);
  ctx.textBaseline = 'middle';
  setText(18, 600);
  ctx.textAlign = 'center';
  ctx.fillText('給付單位', M + 80, y + payerH / 2);
  ctx.fillText('統一編號', M + 775, y + payerH / 2);
  setText(20, 500);
  ctx.textAlign = 'left';
  ctx.fillText(state.payerName || '（未填寫）', M + 178, y + payerH / 2, 508);
  setText(20, 500, ink, mono);
  ctx.fillText(state.payerTaxId || '—', M + 868, y + payerH / 2, 220);
  y += payerH;

  // Row 2: Income Type
  const typeH = 56;
  cellBox(M, y, 160, typeH, shade);
  cellBox(M + 160, y, CW - 160, typeH);
  setText(18, 600);
  ctx.textAlign = 'center';
  ctx.fillText('所得類別', M + 80, y + typeH / 2);
  ctx.textAlign = 'left';
  const types = [
    { code: '9A', label: '9A 執行業務所得' },
    { code: '9B', label: '9B 稿費／演講費' },
    { code: '50', label: '50 兼職薪資所得' }
  ];
  let tx = M + 182;
  for (const item of types) {
    const checked = calc.incomeType === item.code;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(tx, y + 17, 22, 22);
    if (checked) {
      ctx.fillStyle = '#2f5241';
      ctx.fillRect(tx + 3, y + 20, 16, 16);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(tx + 6, y + 28);
      ctx.lineTo(tx + 10, y + 32);
      ctx.lineTo(tx + 17, y + 23);
      ctx.stroke();
    }
    setText(18, checked ? 700 : 400, checked ? ink : muted);
    ctx.fillText(item.label, tx + 32, y + typeH / 2);
    tx += 296;
  }
  y += typeH;

  // Row 3: Item Description & Service Period
  const descH = 92;
  cellBox(M, y, 160, descH, shade);
  cellBox(M + 160, y, 540, descH);
  cellBox(M + 700, y, 150, descH, shade);
  cellBox(M + 850, y, CW - 850, descH);
  setText(18, 600);
  ctx.textAlign = 'center';
  ctx.fillText('領款項目', M + 80, y + descH / 2);
  ctx.fillText('服務期間', M + 775, y + descH / 2);
  setText(19, 400);
  ctx.textAlign = 'left';
  const rawDescLines = wrapTextLines(ctx, state.projectTitle || '（未填寫項目名稱）', 504);
  const descLines = rawDescLines.slice(0, 3);
  if (rawDescLines.length > 3) {
    descLines[2] = descLines[2].replace(/.$/, '…');
  }
  const descStartY = y + descH / 2 - ((descLines.length - 1) * 24) / 2;
  descLines.forEach((ln, idx) => ctx.fillText(ln, M + 178, descStartY + idx * 24));
  setText(18, 400);
  ctx.fillText(state.servicePeriod || dateStr, M + 868, y + descH / 2, 224);
  y += descH + 14;

  // Amount & Withholding Table
  const amtCols = [260, 220, CW - 480];
  const hdrH = 42;
  const rowH = 48;
  const headers = ['計算項目', '金額（NT$）', '計算說明與門檻判定'];
  let ax = M;
  headers.forEach((label, idx) => {
    cellBox(ax, y, amtCols[idx], hdrH, '#e9e8e1');
    setText(17, 700);
    ctx.textAlign = idx === 1 ? 'right' : 'center';
    ctx.fillText(label, idx === 1 ? ax + amtCols[idx] - 18 : ax + amtCols[idx] / 2, y + hdrH / 2);
    ax += amtCols[idx];
  });
  y += hdrH;

  const taxDesc = calc.gross === 0 ? '尚未輸入給付金額'
    : calc.taxApplicable
      ? (calc.incomeType === '50'
        ? `達 ${calc.taxYear} 年門檻 $${formatTWD(calc.taxThreshold)}，預扣 5%`
        : `扣繳稅額逾 $2,000，預扣 10%`)
      : (calc.incomeType === '50'
        ? `未達 ${calc.taxYear} 年門檻 $${formatTWD(calc.taxThreshold)}，免預扣`
        : `應扣稅額未逾 $2,000，免預扣`);

  const nhiDesc = calc.gross === 0 ? '尚未輸入給付金額'
    : calc.nhiExempt ? '已勾選免扣（如職業工會投保／附證明）'
    : calc.nhiApplicable
      ? `達門檻 $${formatTWD(calc.nhiThreshold)}，按 2.11% 四捨五入`
      : `未達門檻 $${formatTWD(calc.nhiThreshold)}，免扣補充保費`;

  const amtRows = [
    { label: '應領金額（給付總額）', amount: formatTWD(calc.gross), note: `適用 ${calc.taxYear} 年度稅法門檻（境內居住者）`, bold: true },
    { label: '代扣所得稅', amount: calc.tax > 0 ? `− ${formatTWD(calc.tax)}` : '0', note: taxDesc, bold: false },
    { label: '代扣二代健保補充保費', amount: calc.nhi > 0 ? `− ${formatTWD(calc.nhi)}` : '0', note: nhiDesc, bold: false },
    { label: '代扣合計', amount: calc.totalDeduction > 0 ? `− ${formatTWD(calc.totalDeduction)}` : '0', note: '由給付單位依法代為扣繳並開立扣繳憑單', bold: false },
    { label: '實領金額', amount: `NT$ ${formatTWD(calc.net)}`, note: `新台幣 ${toChineseCurrency(calc.net)}`, bold: true, highlight: true }
  ];

  for (const row of amtRows) {
    ax = M;
    const h = row.highlight ? 58 : rowH;
    const bg = row.highlight ? '#f0f4f1' : null;
    amtCols.forEach((cw, idx) => cellBox(ax + (idx === 0 ? 0 : amtCols.slice(0, idx).reduce((a, b) => a + b, 0)), y, cw, h, bg));
    setText(row.highlight ? 21 : 18, row.bold ? 700 : 400);
    ctx.textAlign = 'left';
    ctx.fillText(row.label, M + 18, y + h / 2);
    setText(row.highlight ? 23 : 19, row.bold ? 700 : 500, row.highlight ? '#214031' : ink, mono);
    ctx.textAlign = 'right';
    ctx.fillText(row.amount, M + amtCols[0] + amtCols[1] - 18, y + h / 2);
    setText(row.highlight ? 18 : 16, row.highlight ? 600 : 400, row.highlight ? '#214031' : muted);
    ctx.textAlign = 'left';
    ctx.fillText(row.note, M + amtCols[0] + amtCols[1] + 18, y + h / 2, amtCols[2] - 32);
    y += h;
  }
  y += 14;

  // Payee Info Section
  const infoH = 48;
  const infoGrid = [
    ['領款人姓名', state.payeeName || '—', '身分證字號', state.payeeId || '—'],
    ['聯絡電話', state.payeePhone || '—', '匯款銀行', state.bankName || '—'],
    ['戶名', state.bankAccountName || state.payeeName || '—', '匯款帳號', state.bankAccount || '—']
  ];
  for (const [k1, v1, k2, v2] of infoGrid) {
    cellBox(M, y, 160, infoH, shade);
    cellBox(M + 160, y, 392, infoH);
    cellBox(M + 552, y, 160, infoH, shade);
    cellBox(M + 712, y, CW - 712, infoH);
    setText(17, 600);
    ctx.textAlign = 'center';
    ctx.fillText(k1, M + 80, y + infoH / 2);
    ctx.fillText(k2, M + 632, y + infoH / 2);
    setText(18, 400);
    ctx.textAlign = 'left';
    ctx.fillText(v1, M + 176, y + infoH / 2, 364);
    const useMono = k2 === '身分證字號' || k2 === '匯款帳號';
    setText(18, 400, ink, useMono ? mono : font);
    ctx.fillText(v2, M + 728, y + infoH / 2, CW - 744);
    y += infoH;
  }
  // Full-width address row
  cellBox(M, y, 160, infoH, shade);
  cellBox(M + 160, y, CW - 160, infoH);
  setText(17, 600);
  ctx.textAlign = 'center';
  ctx.fillText('戶籍／通訊地址', M + 80, y + infoH / 2);
  setText(18, 400);
  ctx.textAlign = 'left';
  ctx.fillText(state.payeeAddress || '—', M + 176, y + infoH / 2, CW - 196);
  y += infoH + 16;

  // Attachments Area: ID Front / ID Back side by side + Passbook Cover below
  const idGap = 20;
  const idW = (CW - idGap) / 2;
  const idH = 310;
  const slots = [
    { key: 'idFront', label: '身分證正面影本黏貼處', x: M, y, w: idW, h: idH },
    { key: 'idBack', label: '身分證反面影本黏貼處', x: M + idW + idGap, y, w: idW, h: idH }
  ];
  for (const s of slots) {
    cellBox(s.x, s.y, s.w, 34, shade);
    setText(16, 600);
    ctx.textAlign = 'center';
    ctx.fillText(s.label, s.x + s.w / 2, s.y + 17);
    ctx.save();
    ctx.fillStyle = '#fcfcfa';
    ctx.fillRect(s.x, s.y + 34, s.w, s.h - 34);
    ctx.strokeStyle = softLine;
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(s.x + 1, s.y + 35, s.w - 2, s.h - 36);
    ctx.restore();
    if (images[s.key]) {
      const im = await loadImageElement(images[s.key]);
      drawFittedImage(ctx, im, s.x, s.y + 34, s.w, s.h - 34, 8);
    } else {
      setText(15, 400, '#8c918d');
      ctx.textAlign = 'center';
      ctx.fillText('（未附圖／可於本機匯入並加防盜浮水印）', s.x + s.w / 2, s.y + 34 + (s.h - 34) / 2);
    }
  }
  y += idH + 16;

  // Passbook cover slot
  const passH = 320;
  cellBox(M, y, CW, 34, shade);
  setText(16, 600);
  ctx.textAlign = 'center';
  ctx.fillText('存摺封面影本黏貼處（須清晰顯示銀行代碼、分行、戶名與帳號）', M + CW / 2, y + 17);
  ctx.save();
  ctx.fillStyle = '#fcfcfa';
  ctx.fillRect(M, y + 34, CW, passH - 34);
  ctx.strokeStyle = softLine;
  ctx.setLineDash([7, 5]);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(M + 1, y + 35, CW - 2, passH - 36);
  ctx.restore();
  if (images.passbook) {
    const im = await loadImageElement(images.passbook);
    drawFittedImage(ctx, im, M, y + 34, CW, passH - 34, 10);
  } else {
    setText(15, 400, '#8c918d');
    ctx.textAlign = 'center';
    ctx.fillText('（未附圖／可於本機匯入並加防盜浮水印）', M + CW / 2, y + 34 + (passH - 34) / 2);
  }
  y += passH + 16;

  // Legal statement & Signature box
  const sigBoxH = 196;
  cellBox(M, y, 660, sigBoxH);
  cellBox(M + 660, y, CW - 660, sigBoxH);

  setText(15, 400, muted);
  ctx.textAlign = 'left';
  ctx.fillText('茲收到上列勞務報酬無誤，本人確認所得資料正確，同意給付單位依法申報各類所得扣繳憑單。', M + 18, y + 26, 624);

  setText(16, 600, ink);
  ctx.fillText('領款人簽章：', M + 18, y + 66);

  if (state.signatureDataUrl) {
    const sigImg = await loadImageElement(state.signatureDataUrl);
    drawFittedImage(ctx, sigImg, M + 128, y + 48, 360, 104, 4);
  } else {
    setText(15, 400, '#a0a5a1');
    ctx.fillText('（請於此簽名或蓋章）', M + 148, y + 104);
  }

  ctx.strokeStyle = softLine;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(M + 128, y + 158);
  ctx.lineTo(M + 628, y + 158);
  ctx.stroke();

  setText(15, 400, muted);
  ctx.fillText(`簽署日期：${dateStr}`, M + 18, y + 177);

  // Right reviewer boxes
  cellBox(M + 660, y, (CW - 660) / 2, 42, shade);
  cellBox(M + 660 + (CW - 660) / 2, y, (CW - 660) / 2, 42, shade);
  setText(16, 600, ink);
  ctx.textAlign = 'center';
  ctx.fillText('經手人', M + 660 + (CW - 660) / 4, y + 21);
  ctx.fillText('主管／財務核章', M + 660 + ((CW - 660) * 3) / 4, y + 21);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(M + 660 + (CW - 660) / 2, y);
  ctx.lineTo(M + 660 + (CW - 660) / 2, y + sigBoxH);
  ctx.stroke();
  y += sigBoxH + 14;

  // Notes footer (wrapped up to 2 lines without horizontal squashing)
  if (state.notes) {
    setText(14, 400, muted);
    ctx.textAlign = 'left';
    const rawNoteLines = wrapTextLines(ctx, `備註：${state.notes}`, CW);
    const noteLines = rawNoteLines.slice(0, 2);
    if (rawNoteLines.length > 2) {
      noteLines[1] = noteLines[1].replace(/.$/, '…');
    }
    noteLines.forEach((ln, idx) => ctx.fillText(ln, M, y + 6 + idx * 19));
    y += noteLines.length * 19 + 8;
  }
  setText(13, 400, '#727874');
  ctx.textAlign = 'center';
  ctx.fillText(
    '本表單由「零上傳勞報單」100% 本機端生成，所有個資與證件影本未經任何伺服器傳輸。稅務試算依台灣公告門檻供參考，實際金額以給付單位核定為準。',
    W / 2,
    H - 42,
    CW
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(Error('PNG export failed'));
    }, 'image/png');
  });
}
