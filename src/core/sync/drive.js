/* Google Drive 同步：透過使用者自己部署的 Apps Script 網址上傳、下載 */
import { S, render, toast } from '../state.js'
import { isoD } from '../lib.js'
import { bkHash, bkStat, restoreFrom, snap } from './merge.js'
import { fbMark } from './account.js'
export const BK = 'fitlog.backup'
export let BKS = {}
try {
  BKS = JSON.parse(localStorage.getItem(BK) || '{}') || {}
} catch (e) {
  BKS = {}
}
export const bkSave = () => {
  try {
    localStorage.setItem(BK, JSON.stringify(BKS))
  } catch (e) {}
}
export const bkOk = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u || '')
export const bkFetch = o => {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 20000)
  return fetch(BKS.url, Object.assign({ signal: c.signal }, o || {}))
    .then(r => r.json())
    .finally(() => clearTimeout(t))
}
export const bkCode = () => `// 健身計時記錄：Google Drive 同步（貼到 script.google.com）
// 網址本身就是通行證，不要分享給別人。每天留一份檔案，當天的變更會更新同一個檔案。
const FOLDER = '健身紀錄備份';
function folder_() { const it = DriveApp.getFoldersByName(FOLDER); return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function files_() { const a = [], it = folder_().getFiles(); while (it.hasNext()) { const f = it.next(); if (/^fitlog-.*\\.json$/.test(f.getName())) a.push(f); } return a.sort((x, y) => y.getLastUpdated() - x.getLastUpdated()); }
function doPost(e) {
  let d; try { d = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'data' }); }
  if (!d || d.app !== 'fitlog' || !Array.isArray(d.workouts) || !d.workouts.length) return out_({ ok: false, err: 'data' });
  const name = 'fitlog-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') + '.json';
  const it = folder_().getFilesByName(name), body = JSON.stringify(d);
  if (it.hasNext()) it.next().setContent(body); else folder_().createFile(name, body, 'application/json');
  return out_({ ok: true, name: name });
}
function doGet() {
  const f = files_()[0];
  return out_({ ok: true, name: f ? f.getName() : null, data: f ? JSON.parse(f.getBlob().getDataAsString()) : null });
}
`
export const bkErr = e =>
  e && e.name === 'AbortError'
    ? 'Apps Script 太久沒回應'
    : navigator.onLine === false
      ? '沒有網路'
      : '連不上 Apps Script，請檢查網址和部署設定（存取權要選「任何人」）'
export let bkT = 0,
  bkSeq = 0,
  bkTry = 0,
  bkRetry = 0
/* 存檔時呼叫：記成待上傳，5 秒內沒有新的變更就同步 */
export function bkMark() {
  fbMark()
  if (!bkOk(BKS.url)) return
  bkSeq++
  if (!BKS.dirty) {
    BKS.dirty = Date.now()
    bkSave()
  }
  clearTimeout(bkT)
  bkT = setTimeout(() => bkSync(false), 5000)
}
export async function bkSync(manual) {
  if (!bkOk(BKS.url)) {
    if (manual) toast('先貼上 Apps Script 的網址')
    return false
  }
  if (bkSync.busy) {
    if (manual) bkSync.again = true
    else bkSync.later = true
    return false
  }
  clearTimeout(bkT)
  clearTimeout(bkRetry)
  bkSync.busy = true
  bkTry = Date.now()
  bkStat('同步中…')
  if (manual) toast('同步中…', 20000)
  const seq = bkSeq
  let ok = false,
    n = 0,
    up = false
  try {
    const g = await bkFetch()
    if (!g || !g.ok) throw new Error('Apps Script 回傳錯誤，請確認貼上的是最新的程式碼')
    let rh = ''
    if (g.data && g.data.app === 'fitlog') {
      rh = bkHash(g.data.profile, g.data.workouts)
      n = restoreFrom(g.data, true)
    }
    if (S.workouts.length && bkHash(S.profile, S.workouts) !== rh) {
      const j = await bkFetch({ method: 'POST', body: JSON.stringify(snap()) })
      if (!j || !j.ok) throw new Error('Apps Script 回傳錯誤，請確認貼上的是最新的程式碼')
      up = true
    }
    BKS.last = Date.now()
    BKS.err = ''
    BKS.fails = 0
    if (seq === bkSeq) BKS.dirty = 0
    ok = true
    if (manual)
      toast(
        n ? `已同步，帶回 ${n} 筆其他裝置的紀錄` : up ? '已同步到 Google Drive' : '已經是最新的了',
      )
  } catch (e) {
    BKS.err = e && e.message && /Apps Script 回傳/.test(e.message) ? e.message : bkErr(e)
    if (navigator.onLine !== false) BKS.fails = (BKS.fails || 0) + 1
    if (manual) toast(navigator.onLine === false ? '沒有網路，連上後會自動同步' : '同步失敗')
  }
  bkSave()
  bkSync.busy = false
  bkStat()
  if (!ok) {
    const d = isoD(Date.now())
    if (!manual && BKS.fails >= 3 && BKS.nag !== d) {
      BKS.nag = d
      bkSave()
      toast('Google Drive 同步一直失敗，到「個人資料」看看', 4000)
    }
    if (BKS.dirty)
      bkRetry = setTimeout(() => bkSync(false), Math.min(10, Math.max(1, BKS.fails || 1)) * 60e3)
  }
  if (bkSync.again || bkSync.later) {
    const m = !!bkSync.again
    bkSync.again = bkSync.later = false
    if (ok || m) setTimeout(() => bkSync(m), ok ? 500 : 0)
  }
  return ok
}
export const bkState = () => BKS
export function bkSetUrl(v) {
  const was = bkOk(BKS.url)
  BKS.url = v
  BKS.err = ''
  bkSave()
  if (bkOk(v) && !was) {
    BKS.since = Date.now()
    bkSave()
  }
  if (bkOk(v) !== was) {
    render()
    if (bkOk(v)) bkSync(true)
  }
}
