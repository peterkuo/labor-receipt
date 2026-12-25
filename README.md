# 零上傳勞報單 · Labor Receipt

**Live site:** https://peterkuo.github.io/labor-receipt/
**Public directory:** https://peterkuo.github.io/webApps/
**Current version:** `v001 · Beta`

A 100% client-side, zero-upload Taiwan labor remuneration receipt (勞務報酬單) generator built for freelancers, lecturers, and part-time workers. All calculations, anti-theft watermarked ID/passbook image composition, handwritten signatures, and A4 exports run entirely inside your browser with zero servers, accounts, or external runtime CDNs.

## Key Features

- **Taiwan Tax & 2nd-Gen NHI Calculator** (`2026` / `2025` thresholds, ROC residents):
  - `9A` Professional Fee / `9B` Royalty & Lecture Fee: 2.11% 2nd-gen NHI when single payment ≥ NT$20,000 (rounded to integer NT$); 10% income tax withheld when tax exceeds NT$2,000 (gross ≥ NT$20,010). Includes note on 9B's NT$180,000 annual exemption.
  - `50` Part-Time / Non-Fixed Salary: 2.11% NHI linked to annual minimum wage (`2026`: NT$29,500 / `2025`: NT$28,590); 5% income tax threshold (`2026`: NT$90,501 / `2025`: NT$88,501).
  - Optional NHI exemption toggle (e.g., occupational union proof), reverse **net → gross** helper, and formal Chinese uppercase NT$ conversion (`新台幣參萬元整`).
- **Local Anti-Theft Watermark Composer**: Import ID front, ID back, and passbook cover photos directly on your device, rotate 90° if needed, and stamp custom diagonal-tiled or centered watermarks (e.g. `僅供 XX 公司請款使用`) via Canvas. Images remain strictly in tab memory and are never persisted to `localStorage`.
- **Handwritten Signature Pad**: High-resolution Pointer Events `<canvas>` supporting mouse, touch, and stylus with ink color toggle (black / dark blue) and stroke undo.
- **A4 Export & Printing**: Live A4 preview sheet, one-click high-resolution A4 PNG export (`1240 × 1754` px @ 150 DPI, zero external libraries), and `@media print` styling for crisp Print / Save as PDF.
- **Privacy & Offline Support**: Optional opt-in `localStorage` persistence for reusable personal text fields only, with one-click personal data purge. Works offline via Service Worker and downloadable single-file `offline.html` (`Ctrl+S` / `⌘S`).

## Privacy & Analytics

- **Zero uploads:** No personal details, amounts, ID photos, passbook photos, or signatures ever leave your browser.
- **Share link:** Shares only the clean canonical URL (`https://peterkuo.github.io/labor-receipt/`), never form values or query parameters.
- **Page-view counting:** Online visits to `https://peterkuo.github.io/labor-receipt/` send a single anonymous view ping to [GoatCounter](https://www.goatcounter.com/help/privacy) (`https://taione.goatcounter.com/count`) with fixed path and title only. Local previews, `file://`, and downloaded offline HTML never trigger analytics.

## Usage Notes & Limitations

- Tax rules default to ROC resident withholding regulations (中華民國境內居住之個人) for reference only. Please confirm final withholding amounts with the payer's accounting department.
- Primary UI language is Traditional Chinese (Taiwan) with full English UI support (`Beta` phase). Printed A4 receipt labels remain standard Taiwan accounting Chinese for direct submission.

## Local Development

```bash
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License & Author

[MIT License](./LICENSE) — I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.
