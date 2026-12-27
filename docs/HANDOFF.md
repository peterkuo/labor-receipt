# 零上傳勞報單（labor-receipt）交接紀錄

## 目標與使用情境
- 台灣個人接案、講師、臨時工專用 100% 本機零上傳勞務報酬單生成器。
- 預設繁體中文（台灣），支援英文介面切換（`v002 · Beta`）；A4 單據維持標準台灣會計繁中格式，可直接送交財務核銷。

## 使用者已確認的偏好、專案例外及原因
- **專案授權**：使用者授權一次完成建置、自動驗收、本機 Git、GitHub Pages 發布、`catalog.local` 登記、公開目錄佇列投遞與釋鎖。
- **Beta 語言範圍例外**：依 `publishing.md` Beta 期規範與任務規格，表單主語言為 `zh-TW` 並附完整 `en` 介面翻譯；`locales.js` 外框／說明／歷史版本保留完整 18 語系。
- **版號標記**：`version.js` 維持 `const RELEASE = 'v002';`，頁首低調顯示 `v002 · Beta` 與純文字 `by TaiOne`。

## 檔案分工、資料保存、版本與快取機制
- `index.html` / `style.css`：無印極簡暖紙風格、桌機雙欄即時預覽、手機雙分頁（填寫資料／A4 預覽與匯出）＋底部實領摘要條、`@media print` A4 列印樣式。
- `tax.js`：純邏輯稅務試算（無 DOM 依賴），支援 2026 / 2025 門檻、9A / 9B / 50、二代健保免扣、實領反推應領、新台幣大寫金額與非阻擋身分證檢查碼提示。
- `canvas-export.js`：純本機 Canvas 防盜浮水印影像合成（長邊 1200px 壓縮）與 A4（`1240×1754` px @ 150 DPI）PNG 繪製引擎，零外部套件。
- `app.js`：介面互動、Pointer Events 手寫簽名板（支援筆色／撤銷／清除）、僅存文字欄位的選用 `localStorage`（`labor-receipt.profile.v1`）與內嵌式防誤觸一鍵清除。
- `site.js` / `sw.js` / `download.js` / `versions.js`：瀏覽器自動查版與安裝版手動更新隔離、GoatCounter 正式站匿名瀏覽計數、單檔離線下載與按需歷史版本。
- **隱私隔離**：身分證正反面與存摺封面圖檔僅存分頁記憶體，絕不寫入 `localStorage` 或任何網址參數；分享鍵僅分享乾淨網址 `https://peterkuo.github.io/labor-receipt/`。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/offline.mjs` 產製 `offline.html`（內含 `style.css`、`version.js`、`locales.js`、`tax.js`、`canvas-export.js`、`app.js` 與 MIT `LICENSE` 全文），零外部資源、零統計。
- 圖示由 `tools/icons.mjs` 原創繪製（180 / 192 / 512 PNG）。

## 本機預覽、測試、建置及發布指令
- 預覽準備：`node tools/prepare-preview.mjs`
- 單元與範本檢查：`node --test tools/verify.mjs`
- 本機預覽：`node tools/preview.mjs`
- 發布：`node tools/publish.mjs`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- Repo：https://github.com/peterkuo/labor-receipt （公開，分支 `main`，Pages 來源為 `main` 根目錄，`https_enforced: true`）
- English About 與 Website 已設定（Website：`https://peterkuo.github.io/labor-receipt/`）
- 正式網址：https://peterkuo.github.io/labor-receipt/
- `v001 · Beta` 發布提交 SHA：`a2fabb5b81dbdf05ffa0ff623f8459d7d9e35c8d`（`.github/workflows/verify.yml` 因目前 `gh` OAuth 權杖未含 `workflow` scope 故略過推送，改於本機執行 `node --test tools/verify.mjs` 驗證）
- Pages 部署紀錄：`status: built`（`2026-12-25T09:21:10Z`），透過 GitHub Pages CDN IP（`185.199.108.153`）以標準 HTTPS 驗證回傳 HTTP 200，`version.js` 為 `const RELEASE = 'v001';`，首頁含 `零上傳勞報單`、`v001 · Beta`、`by TaiOne`（註：本機目前 DNS 將 `peterkuo.github.io` 解析至 `202.39.62.156` 導致直連逾時，非 GitHub Pages 故障）。

## 共用測試清單與公開目錄狀態
- `catalog.local`：已登記 `labor-receipt` → `零上傳勞報單`（`--refresh` 啟動中逾時未完成，待本機網路與 4417 服務恢復後可重刷）。
- 公開目錄投遞箱 `directory-queue`：已投遞（`id: 24`, `status: pending`, `version: v001`, `url: https://peterkuo.github.io/labor-receipt/`, `sha: a2fabb5b81dbdf05ffa0ff623f8459d7d9e35c8d`），待總排程統一 `flush`。

## 已測項目與結果、實機待測項目
- **2026-12-26 `v002 · Beta` 依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕**：
  - 桌機 `.paper-stage` 加入視口高度上限與獨立捲動（`max-height: calc(100dvh - 102px); overflow-y: auto;`），筆電 `1280×800` 不再裁切底部存摺與簽名槽；`@media print` 與手機版維持展開無裁切。
  - 手寫簽名 `pointermove` 改為增量線段繪製，延後至 `pointerup`／`pointercancel` 才執行 `toDataURL` 與預覽同步，消除簽名掉幀。
  - 頂部 `#language`（Beta 期僅顯示完整支援之 `zh-TW` / `en`）與匯出列 `#btnShare`（R053）收進「？」說明視窗頂端，補齊全表單英文 `data-i18n-placeholder`，弱化 `.privacy-chip` 非按鈕視覺並改寫口語化記憶體提示。
  - Card 2 重組：`#receiptNo` 移回上方案件區、低頻選填（戶名／備註）收折、已記憶個資支援折疊摘要列與一鍵展開；拆分「開新單據（保留個資，支援 5 秒 Toast Undo）」與「清除本機個資（內嵌二次確認）」；Toast 升級 Top Layer Popover（R098）；變更稅別／年度／免扣／金額時自動清除過期 `#reverseHint`。
  - `canvas-export.js` 長備註改為自動換行（最多 2 行加省略號）且長領款項目超 3 行補省略號，避免文字水平壓扁。
  - 已重建 `offline.html`；`node --test tools/verify.mjs` PASS (20/20)、`stability-lint` PASS (0 error, 0 warn)、`stability-smoke` PASS (5/5 gates)。
- `v001 · Beta` 基線：無頭 Edge CDP E2E 驗收通過；線上 GitHub Pages `status: built`。
- 實機待測：iPhone Safari / Android Chrome 主畫面安裝、拍照上傳 EXIF 方向確認、觸控手寫簽名手感與系統列印存 PDF。

## 已知限制與下一步
- 稅務規則預設適用台灣境內居住者（非居住者適用不同扣繳率）。
- 轉正（移除 Beta）前可補齊其餘 16 語系表單標籤翻譯，並依實測回饋微調列印與 PNG 版面間距。

## Wave 3 回補（v003）
- 2026-12-27：補齊全域 `[hidden] { display: none !important; }`（R105/R143），同步更新 `index.html` 頁首 `<small id="version">v003 · Beta</small>`（修復 `verify.mjs` 版本字串檢查失敗），升版至 `v003`、重建 `offline.html` 並封存 `history/v002.html`。
- 驗收：`tools/verify.mjs` 20/20 PASS、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。
