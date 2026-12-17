/* 同步的進入點：Google Drive（自己的 Apps Script）、帳號（Firebase REST）、備份檔匯出匯入。
   實際程式在 sync/ 資料夾，這裡只把它們接起來，並在 App 開啟時啟動自動同步。 */
import { BKS, bkOk, bkSync, bkTry } from './sync/drive.js'
import { bkStat, fbStat } from './sync/merge.js'
import { FBS, fbOn, fbSync, fbTry } from './sync/account.js'
export * from './sync/merge.js'
export * from './sync/backup-file.js'
export * from './sync/drive.js'
export * from './sync/account.js'
/* 打開、回到前景、連上網路：抓最新的；離開前景：有待上傳就馬上傳 */
export function startSync() {
  document.addEventListener('visibilitychange', () => {
    if (!bkOk(BKS.url)) return
    if (document.hidden) {
      if (BKS.dirty) bkSync(false)
    } else if (BKS.dirty || Date.now() - bkTry > 30e3) bkSync(false)
  })
  window.addEventListener('online', () => {
    if (bkOk(BKS.url)) bkSync(false)
  })
  window.addEventListener('offline', () => bkStat())
  document.addEventListener('visibilitychange', () => {
    if (!fbOn()) return
    if (document.hidden) {
      if (FBS.dirty) fbSync(false)
    } else if (FBS.dirty || Date.now() - fbTry > 30e3) fbSync(false)
  })
  window.addEventListener('online', () => {
    if (fbOn()) fbSync(false)
  })
  window.addEventListener('offline', () => fbStat())
  setTimeout(() => bkSync(false), 1500)
  setTimeout(() => fbSync(false), 2000)
}
