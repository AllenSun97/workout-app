/* 按鈕動作：我的設定：Google Drive 同步、帳號登入、備份檔 */
import { openSheet, toast } from '../state.js'
import { $ } from '../lib.js'
import { shMe } from '../../sheets/me.jsx'
import { bkCode, bkExport, bkSync, fbOut, fbReset, fbSign, fbSync } from '../sync.js'

export const settingsActions = {
  me: () => openSheet(shMe),
  bkcode: () => {
    const c = bkCode()
    ;(navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(
      () => toast('已複製，貼到 Apps Script'),
      () => {
        const d = $('.bkd')
        if (d) {
          d.open = true
          const t = d.querySelector('textarea')
          t.focus()
          t.select()
        }
        toast('請長按程式碼全選複製')
      },
    )
  },
  bknow: () => bkSync(true),
  fblogin: () => fbSign(false),
  fbsignup: () => fbSign(true),
  fbreset: () => fbReset(),
  fbout: () => fbOut(),
  fbnow: () => fbSync(true),
  bkexp: () => bkExport(),
  bkimp: () => {
    const f = $('#bkfile')
    f && f.click()
  },
}
