# 連連看著色畫教案生成器

依數字連點成圖，再著色。給長者據點、日照中心、幼兒園、國小，以及身心障礙服務的老師使用，可產生 A4 紙本教材。

## 怎麼用

直接開啟 <https://mattsue1003.github.io/dot-to-dot-coloring/> 就能使用；沒有網路時，下載 `連連看著色畫教案生成器_離線版.html`，單一檔案就能使用，不必登入。離線時字體會改用電腦內建的字體。

1. 挑圖案：共 20 種，每種都有簡易版和精緻版，可以複選，也可以自己描圖。
2. 「點旁的數字」可選數字、倍數、注音、英文，也可以選沒有數字（只有點，或只有虛線外框）。
3. 選服務對象，會自動套用建議的點數、數字大小和教案內容。
4. 選背景場景，以及要印的頁面：學習單、三種難度、完整著色頁、解答、活動教案、觀察紀錄表。
5. 按「下載 PDF」，列印時選 A4、實際大小。

`範例_*.pdf` 可以先印出來看效果。

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `index.html`、`app.js` | 網頁畫面與程式 |
| `data.js` | 圖案說明、提問、各對象的教案文字、背景搭配 |
| `images.js` | 線稿與背景（由 `convert.py` 產生，請勿手改） |
| `ui.css` | 色鉛筆風格的網頁素材（由 `ui.py` 產生） |
| `gemini-src/`、`gemini-bg/`、`gemini-ui/` | Gemini 生成的原圖：線稿、背景、網頁插圖 |

## 修改後重新產生

```
pip install opencv-python-headless numpy pillow
python3 convert.py   # 線稿或背景有更動時
python3 ui.py        # 網頁插圖有更動時
python3 build.py     # 重新合併離線版
node test.mjs        # 需要 Playwright，會一併更新兩份範例 PDF
```

新增圖案時，把線稿存成 `gemini-src/<id>_easy.jpeg` 和 `<id>_fine.jpeg`，再到 `data.js` 加上同一個 id 的說明。

圖案由 Google Gemini 生成。教案文字與難度為一般帶領原則，使用前請專業人員依現場狀況調整。
