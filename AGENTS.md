# labor-receipt 專案規則

此為獨立的 GitHub Pages Web App（繁體中文顯示名稱：「零上傳勞報單」）。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節，無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。用繁體中文（台灣）溝通。

- 開工固定順序：`README.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md`（必先讀第一、二層）→ `docs/RIGHTS.md` 與 Git 狀態。
- 本專案鎖定台灣個人接案／講師／臨時工「100% 本機零上傳勞務報酬單生成器」，主語言為繁體中文（台灣）並附完整英文介面（Beta 期）。
- **核心隱私底線**：身分證正反面與存摺封面圖片只留分頁記憶體、嚴禁寫入 `localStorage`；分享按鈕（R053）只分享乾淨正式網址，絕不夾帶任何個資參數；所有計算、浮水印與 A4 PNG 繪製零外部 CDN、零上傳。
- **版號規則**：`version.js` 保持 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta` 與純文字不可點擊的 `by TaiOne`。
- **常用指令**：`node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node tools/preview.mjs`、`node tools/publish.mjs`。
