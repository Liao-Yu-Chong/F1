# 車手照片

`drivers.html` 的左右對照會自動去這個資料夾找圖，檔名由車手姓名推導：

| 車手 | 檔名 |
| --- | --- |
| Max Verstappen | `max-verstappen.webp` |
| Isack Hadjar | `isack-hadjar.webp` |
| Nico Hülkenberg | `nico-hulkenberg.webp` |
| Sergio Pérez | `sergio-perez.webp` |

規則：小寫、去掉重音符號、非英數字一律換成 `-`。網站載入 `.webp`，`_master/` 存同名 `.png`。

母檔建議直式去背 PNG，人物置中偏下，高度 1200px 以上（版位在高解析螢幕相當於
1200 裝置像素，母檔比這矮就會糊）。檔案不存在時該張圖和它的版權標註會一起被
移除，不會出現破圖，版面照常。

## 三層資料夾

| 位置 | 內容 | 進版控 |
| --- | --- | --- |
| `_source/` | 維基原圖，帶背景 | 否（可重抓） |
| `_master/` | 去背後的 PNG 母檔 | 是 |
| 本資料夾 | 網站實際載入的 `.webp` | 是 |

## 自動化流程

```
npm run photos:check   # 只查來源和授權，不下載
npm run photos         # 下載原圖到 _source/ 並產生 photo-credits.js
npm run cutout         # rembg 批次去背，_source/ -> _master/
npm run webp           # _master/ -> 本資料夾的 .webp（網站讀這個）
```

改過任何一張母檔，重跑 `npm run webp` 就好。

**WebP 是失真壓縮，母檔一定要留。** 要重壓永遠從 `_master/` 轉一次，不要拿已經
壓過的 WebP 再壓，畫質會一次比一次差。

`npm run cutout` 會覆蓋 `_master/` 裡的同名檔案。手工調過的圖想保住，把 `_source/`
裡的同名原圖刪掉，rembg 就不會產生取代品（`max-verstappen.jpg` 已經先刪掉了）。

## 授權：放圖之前一定要做的一步

維基百科／Wikimedia Commons 的圖**不是無版權**，是「有條件授權」。最常見的
CC BY-SA 要求：標註攝影師、標註授權名稱、附原始連結，而且你去背後的衍生圖
也必須沿用同一個授權。

查授權的最快路徑：

1. 開 Commons 分類頁 `https://commons.wikimedia.org/wiki/Category:<車手英文名>`
2. 點進要用的檔案，看右下「Licensing」區塊
3. 優先挑 **CC0 / Public domain**（無條件）或 **CC BY**（只要掛名），
   避開 CC BY-SA 可以省掉衍生作品也要同授權的麻煩
4. 下載存檔，不要直接連 `upload.wikimedia.org`

## 標註寫在哪

`assets/js/data/teams.js`，該車手物件加 `photoCredit`：

```js
photoCredit: {
  by: "攝影師姓名",
  license: "CC BY-SA 4.0",
  url: "https://commons.wikimedia.org/wiki/File:..."
}
```

有填就會在該側左上角顯示一行標註，沒填就不顯示。**用了需要掛名的圖卻沒填這欄，
等於違反授權**，不要為了版面好看把它拿掉。

自己拍的、或 CC0 的圖可以不填。
