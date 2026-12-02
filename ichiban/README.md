# 2026 辰菲聖誕應援展 一番賞

以活動提供的 `ichiban.html` 為基礎，保留聖誕水晶球設計、辰菲插畫、獎品圖片與開獎動畫。

- 一般籤共 94 抽，每抽 100 元，單次可抽 1–10 抽。
- A～H 賞依各品項剩餘籤數抽選，不放回。
- 最後一張一般籤額外贈送 Last One 賞，不計費。
- 支援暱稱、連抽中獎證明、代抽標記、抽獎紀錄、庫存管理、CSV 與 JSON 備份。

## 現場操作

1. 固定使用同一台裝置、同一個瀏覽器設定檔與同一個網址。不同裝置不會共用庫存。
2. 給參加者使用的前台為 `index.html`；工作人員另開 `admin.html`，輸入初始 PIN `1219`，在「設定」內更換。
3. 輸入暱稱（選填）、選擇抽數後按「抽獎」。每次結果先保存，再播放動畫。
4. 每個時段結束後，到後台匯出 JSON 備份及 CSV 紀錄。更換操作裝置時，先匯出，再於新裝置匯入備份。
5. 抽錯時使用後台「復原上一筆」。重置全部會清除本機紀錄，需要兩次確認。

資料保存在此瀏覽器的 localStorage。清除網站資料、使用無痕視窗、換瀏覽器或換網址，都可能看不到原紀錄；GitHub 儲存庫不會自動保存現場抽獎資料。線上網址和本機預覽網址的庫存也各自獨立。

現場使用同一台 iPad、同一個 Safari 分頁輪流抽獎。前台只顯示抽獎、獎池和中獎證明；後台管理紀錄、庫存與備份。前後台沿用同一份本機資料，切換頁面不會重置；離開後台即重新鎖定。

同一瀏覽器只能有一個可操作的分頁；其餘分頁僅供檢視。請使用後台頁上的「開啟抽獎前台」連結在同一分頁切換。儲存失敗時停止修改，請先匯出備份，再依頁面提示處理。PIN 用於現場防誤觸；這是瀏覽器本機抽獎工具，沒有伺服器帳號驗證或多機同步。

- 參加者前台：`https://annaone0.github.io/daily-hyunlix/ichiban/`
- 工作人員後台：`https://annaone0.github.io/daily-hyunlix/ichiban/admin.html`

## 本機預覽與測試

需要 Node.js 20 或更新版本，不需安裝套件。

```sh
npm start
```

開啟終端機顯示的 `http://127.0.0.1:4173`。

```sh
npm test
```

測試只操作隔離的記憶體資料，不會寫入現場瀏覽器的抽獎紀錄。圖片與字型均隨專案提供，沒有外部圖片或字型服務依賴。

## GitHub Pages

本頁放在既有的 `annaone0/daily-hyunlix` 儲存庫的 `ichiban/` 目錄，沿用原本 GitHub Pages 的部署設定，頁面網址為 `https://annaone0.github.io/daily-hyunlix/ichiban/`。

若另建獨立儲存庫，也可以把本目錄的檔案放在儲存庫根目錄。進入儲存庫的 **Settings → Pages**，選 **Deploy from a branch**，來源設為 **main / (root)**，儲存後等待部署完成。

設定方式參考 [GitHub 官方文件](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。本專案使用相對路徑，可部署在 GitHub Pages 的專案子路徑。

## 檔案

- `index.html`：介面與樣式。
- `app.js`：抽獎、庫存、動畫與管理功能。
- `assets.js`、`assets/`：原始圖片與字型。
- `server.mjs`：本機預覽伺服器。
- `tests/`：抽獎與資料處理驗證。

活動日期、地點、價格、獎品與數量沿用提供的原始檔。
