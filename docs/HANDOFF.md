# 零上傳勞報單（labor-receipt）交接紀錄

## 目標與使用情境
- 台灣個人接案、講師、臨時工專用 100% 本機零上傳勞務報酬單生成器。
- 預設繁體中文（台灣），支援英文介面切換（`v001 · Beta`）；A4 單據維持標準台灣會計繁中格式，可直接送交財務核銷。

## 使用者已確認的偏好、專案例外及原因
- **專案授權**：使用者授權一次完成建置、自動驗收、本機 Git、GitHub Pages 發布、`catalog.local` 登記、公開目錄佇列投遞與釋鎖。
- **Beta 語言範圍例外**：依 `publishing.md` Beta 期規範與任務規格，表單主語言為 `zh-TW` 並附完整 `en` 介面翻譯；`locales.js` 外框／說明／歷史版本保留完整 18 語系。
- **版號標記**：`version.js` 維持 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta` 與純文字 `by TaiOne`。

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
- `node --test tools/verify.mjs`：PASS（20/20，含 2025/2026 9A/9B/50 邊界稅率、二代健保免扣、實領反推、中文大寫、身分證檢查碼、18 語系外框、單檔離線與安全隔離、GoatCounter 範圍、控點未遺漏檢查）。
- `node ..\webapp-kit\tools\stability-lint.mjs labor-receipt`：PASS（0 error, 0 warn）。
- `node ..\webapp-kit\tools\stability-smoke.mjs labor-receipt`：PASS（5/5 gates）。
- 無頭 Edge CDP E2E 驗收（暫存腳本測完已刪）：PASS（桌機 `1280×800`／手機 `390×844`／阿拉伯文 RTL 無水平溢位、9A/50/免扣/實領反推、防盜浮水印影像合成與旋轉、手寫簽名繪製／撤銷與預覽連動、A4 PNG 匯出 321,151 bytes 檔頭驗證、乾淨分享網址 R053、摘要複製、`localStorage` 文字記憶與重整還原且不含影像、內嵌確認一鍵清除、`file://` `offline.html` 離線試算、0 筆 console.error／pageerror／失敗請求）。
- 線上驗收：GitHub Pages `status: built` 且 CDN 直連驗證 HTTP 200（`v001 · Beta`）。
- 實機待測：iPhone Safari / Android Chrome 主畫面安裝、拍照上傳 EXIF 方向確認、觸控手寫簽名手感與系統列印存 PDF。

## 已知限制與下一步
- 稅務規則預設適用台灣境內居住者（非居住者適用不同扣繳率）。
- 轉正（移除 Beta）前可補齊其餘 16 語系表單標籤翻譯，並依實測回饋微調列印與 PNG 版面間距。
