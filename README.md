# workout-app

健身計時記錄：單一頁面的健身紀錄 App（純 HTML／JavaScript，不需建置）。

- `index.html`：App 本體
- `art.json`：動作線稿，依 free-exercise-db（Unlicense）的示範照片描成
- `body.json`：人體肌肉圖，來自 react-native-body-highlighter（ELABBASSI Hicham，MIT 授權，全文在 App 的「資料來源與算法」裡）

紀錄先存在瀏覽器的 localStorage；設定 Apps Script 網址後，每次存檔會自動同步到 Google Drive，打開 App 時自動合併最新的雲端紀錄。「教練」問答只有在 Claude 裡開啟時才能用。
