import { S, render, renderSheet, toast } from './state.js'
import { $, fmtD, hm, isoD } from './lib.js'
import { DEL, cache, migrate, put } from './storage.js'
import { clone } from './data.js'
/* 同步：Google Drive（自己的 Apps Script）、帳號（Firebase REST）、備份檔匯出匯入 */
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
export const snap = () => ({
  app: 'fitlog',
  v: 1,
  at: Date.now(),
  profile: S.profile,
  workouts: S.workouts,
})
export const bkOk = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u || '')
export const bkFetch = o => {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 20000)
  return fetch(BKS.url, Object.assign({ signal: c.signal }, o || {}))
    .then(r => r.json())
    .finally(() => clearTimeout(t))
}
/* 內容指紋：鍵排序、紀錄依 id 排序，不同裝置存的同一份資料會得到同一個值 */
export const canon = o =>
  Array.isArray(o)
    ? '[' + o.map(canon).join(',') + ']'
    : o && typeof o === 'object'
      ? '{' +
        Object.keys(o)
          .filter(k => k !== 'kind' && o[k] !== undefined)
          .sort()
          .map(k => JSON.stringify(k) + ':' + canon(o[k]))
          .join(',') +
        '}'
      : JSON.stringify(o === undefined ? null : o)
export const bkHash = (p, ws) => {
  const t = canon({
    p: p || null,
    w: (ws || [])
      .filter(w => w && w.id)
      .slice()
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  })
  let h = 5381
  for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) | 0
  return t.length + ':' + h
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
/* 打開、回到前景、連上網路：抓最新的；離開前景：有待上傳就馬上傳 */
/* ---------- 帳號同步（Firebase）：Email＋密碼登入，紀錄存在 Firestore 的 users/{uid}，每個人只能讀寫自己的 ----------
 12/15 Allen：其他人不會用 Apps Script，要能登入帳號就同步。不載 Firebase SDK，直接打它的網路 API（REST）。
 同步邏輯和 Drive 一樣：抓雲端最新一份、依 id 合併、有差異才上傳；上傳時帶「版本比對」，兩支手機同時存檔會自動重抓重合併。
 金鑰（apiKey）是公開值，不是密碼；誰能讀寫什麼由 Firestore 的安全規則管。 */
export const FBC = {
  apiKey: 'AIzaSyCEUC4Dsc1hHbCEjIk5Xnmc81e1D3PQjAs',
  projectId: 'fitnesspro-9b29b',
}
export const FB_K = 'fitlog.fb'
export let FBS = {}
try {
  FBS = JSON.parse(localStorage.getItem(FB_K) || '{}') || {}
} catch (e) {
  FBS = {}
}
export const fbSave = () => {
  try {
    localStorage.setItem(FB_K, JSON.stringify(FBS))
  } catch (e) {}
}
export const fbOn = () => !!(FBS.rt && FBS.uid)
export const FBE = {
  EMAIL_EXISTS: '這個 Email 已經註冊過了，請改按「登入」',
  INVALID_LOGIN_CREDENTIALS: 'Email 或密碼不對',
  INVALID_PASSWORD: '密碼不對',
  EMAIL_NOT_FOUND: '找不到這個 Email，請先按「建立帳號」',
  WEAK_PASSWORD: '密碼至少要 6 個字',
  INVALID_EMAIL: 'Email 格式不對',
  MISSING_PASSWORD: '請輸入密碼',
  MISSING_EMAIL: '請輸入 Email',
  TOO_MANY_ATTEMPTS_TRY_LATER: '試太多次了，請稍後再試',
  USER_DISABLED: '這個帳號已停用',
  OPERATION_NOT_ALLOWED: '後台還沒開啟 Email 登入',
  PERMISSION_DENIED: '沒有權限，請確認 Firestore 的安全規則已發布',
  INVALID_ARGUMENT: '資料太大或格式不對，上傳失敗',
}
export const fbMsg = m => {
  const k = String(m || '').split(/[ :]/)[0]
  return FBE[k] || (navigator.onLine === false ? '沒有網路' : '連不上雲端，請稍後再試')
}
export async function fbPost(url, body, form) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 20000)
  try {
    const r = await fetch(url, {
      method: 'POST',
      signal: c.signal,
      headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' },
      body: form ? body : JSON.stringify(body),
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) {
      const e = new Error((j.error && j.error.message) || 'HTTP ' + r.status)
      e.fb = 1
      throw e
    }
    return j
  } finally {
    clearTimeout(t)
  }
}
export const fbAuth = (path, b) =>
  fbPost(`https://identitytoolkit.googleapis.com/v1/accounts:${path}?key=${FBC.apiKey}`, b)
export function fbTok(j) {
  FBS.uid = j.localId || j.user_id || FBS.uid
  FBS.rt = j.refreshToken || j.refresh_token || FBS.rt
  FBS.it = j.idToken || j.id_token
  FBS.exp = Date.now() + (+(j.expiresIn || j.expires_in) || 3600) * 1000 - 60e3
  fbSave()
}
export async function fbToken() {
  if (FBS.it && Date.now() < FBS.exp) return FBS.it
  const j = await fbPost(
    `https://securetoken.googleapis.com/v1/token?key=${FBC.apiKey}`,
    `grant_type=refresh_token&refresh_token=${encodeURIComponent(FBS.rt)}`,
    true,
  )
  fbTok(j)
  return FBS.it
}
export const fbDoc = () =>
  `https://firestore.googleapis.com/v1/projects/${FBC.projectId}/databases/(default)/documents/users/${FBS.uid}`
export async function fbReq(url, o) {
  const t = await fbToken(),
    c = new AbortController(),
    tm = setTimeout(() => c.abort(), 20000)
  try {
    const r = await fetch(
      url,
      Object.assign({ signal: c.signal }, o, {
        headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
      }),
    )
    const j = await r.json().catch(() => ({}))
    if (!r.ok) {
      const e = new Error((j.error && j.error.status) || 'HTTP ' + r.status)
      e.code = r.status
      e.fb = 1
      throw e
    }
    return j
  } finally {
    clearTimeout(tm)
  }
}
export async function fbGet() {
  try {
    const j = await fbReq(fbDoc())
    let d = null
    try {
      d = JSON.parse(j.fields.data.stringValue)
    } catch (e) {}
    return { d, ut: j.updateTime }
  } catch (e) {
    if (e.code === 404) return { d: null, ut: null }
    throw e
  }
}
export const fbPut = ut =>
  fbReq(
    fbDoc() +
      `?updateMask.fieldPaths=data&updateMask.fieldPaths=at&currentDocument.${ut ? 'updateTime=' + encodeURIComponent(ut) : 'exists=false'}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        fields: {
          data: { stringValue: JSON.stringify(snap()) },
          at: { integerValue: String(Date.now()) },
        },
      }),
    },
  )
export let fbT = 0,
  fbSeq = 0,
  fbTry = 0,
  fbRetry = 0
export const fbBad =
  /TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED|CREDENTIAL_TOO_OLD/
export function fbMark() {
  if (!fbOn()) return
  fbSeq++
  if (!FBS.dirty) {
    FBS.dirty = Date.now()
    fbSave()
  }
  clearTimeout(fbT)
  fbT = setTimeout(() => fbSync(false), 5000)
}
export async function fbSync(manual) {
  if (!fbOn()) {
    if (manual) toast('先登入帳號')
    return false
  }
  if (fbSync.busy) {
    if (manual) fbSync.again = true
    else fbSync.later = true
    return false
  }
  clearTimeout(fbT)
  clearTimeout(fbRetry)
  fbSync.busy = true
  fbTry = Date.now()
  fbStat('同步中…')
  if (manual) toast('同步中…', 20000)
  const seq = fbSeq
  let ok = false,
    n = 0,
    up = false
  try {
    for (let k = 0; k < 4; k++) {
      const g = await fbGet()
      let rh = ''
      if (g.d && g.d.app === 'fitlog') {
        rh = bkHash(g.d.profile, g.d.workouts)
        n += restoreFrom(g.d, true)
      }
      if (S.workouts.length && bkHash(S.profile, S.workouts) !== rh) {
        try {
          await fbPut(g.ut)
          up = true
          break
        } catch (e) {
          if (
            k < 3 &&
            (e.code === 409 || /FAILED_PRECONDITION|ABORTED|ALREADY_EXISTS/.test(e.message))
          )
            continue
          throw e
        }
      } else break
    }
    FBS.last = Date.now()
    FBS.err = ''
    FBS.fails = 0
    if (seq === fbSeq) FBS.dirty = 0
    ok = true
    if (manual)
      toast(n ? `已同步，帶回 ${n} 筆其他裝置的紀錄` : up ? '已同步到你的帳號' : '已經是最新的了')
  } catch (e) {
    if (e && e.fb && fbBad.test(e.message)) {
      FBS.rt = ''
      FBS.it = ''
      FBS.err = '登入過期了，請重新登入'
    } else FBS.err = fbMsg(e && e.message)
    if (navigator.onLine !== false) FBS.fails = (FBS.fails || 0) + 1
    if (manual) toast(navigator.onLine === false ? '沒有網路，連上後會自動同步' : '同步失敗')
  }
  fbSave()
  fbSync.busy = false
  fbStat()
  if (!ok && fbOn() && FBS.dirty)
    fbRetry = setTimeout(() => fbSync(false), Math.min(10, Math.max(1, FBS.fails || 1)) * 60e3)
  if (fbSync.again || fbSync.later) {
    const m = !!fbSync.again
    fbSync.again = fbSync.later = false
    if (ok || m) setTimeout(() => fbSync(m), ok ? 500 : 0)
  }
  return ok
}
export async function fbSign(sign) {
  const em = (($('#fbem') || {}).value || '').trim(),
    pw = ($('#fbpw') || {}).value || ''
  if (!em || !pw) {
    fbStat(em ? '請輸入密碼' : '請輸入 Email 和密碼')
    return
  }
  fbStat('處理中…')
  try {
    const j = await fbAuth(sign ? 'signUp' : 'signInWithPassword', {
      email: em,
      password: pw,
      returnSecureToken: true,
    })
    if (
      FBS.linked &&
      FBS.linked !== j.localId &&
      !confirm(
        '這支手機上的紀錄原本屬於另一個帳號。\n繼續登入的話，這些紀錄會合併進這個帳號。\n\n要繼續嗎？',
      )
    ) {
      fbStat('已取消')
      return
    }
    FBS.email = j.email || em
    FBS.linked = j.localId
    FBS.err = ''
    FBS.fails = 0
    fbTok(j)
    renderSheet()
    toast(sign ? '帳號建好了，開始同步' : '登入成功，開始同步')
    fbSync(true)
  } catch (e) {
    fbStat(fbMsg(e && e.message))
  }
}
export async function fbReset() {
  const em = (($('#fbem') || {}).value || '').trim()
  if (!em) {
    fbStat('先輸入 Email，再按「忘記密碼」')
    return
  }
  try {
    await fbAuth('sendOobCode', { requestType: 'PASSWORD_RESET', email: em })
    fbStat('已寄出重設密碼的信，請到信箱收（也看看垃圾郵件）')
  } catch (e) {
    fbStat(fbMsg(e && e.message))
  }
}
export function fbOut() {
  if (!confirm('要登出嗎？\n這支手機上的紀錄會保留，雲端的紀錄也不受影響。')) return
  clearTimeout(fbT)
  clearTimeout(fbRetry)
  {
    const l = FBS.linked
    for (const k of Object.keys(FBS)) delete FBS[k]
    FBS.linked = l
  }
  fbSave()
  renderSheet()
  toast('已登出')
}
export const bkAgo = t => {
  const m = Math.floor((Date.now() - t) / 60e3)
  return m < 1
    ? '剛剛'
    : m < 60
      ? m + ' 分鐘前'
      : m < 24 * 60
        ? Math.floor(m / 60) + ' 小時前'
        : fmtD(t) + ' ' + hm(t)
}
export function restoreFrom(d, quiet) {
  if (!d || d.app !== 'fitlog' || !Array.isArray(d.workouts)) {
    if (!quiet) toast('這不是健身紀錄的備份檔')
    return 0
  }
  const del = new Set((S.profile.del || []).concat((d.profile && d.profile.del) || [])),
    map = new Map(S.workouts.map(w => [w.id, w]))
  let n = 0
  for (const w of d.workouts) {
    if (!w || !w.id || del.has(w.id)) continue
    const o = map.get(w.id)
    if (!o || (w.t || 0) > (o.t || 0)) {
      map.set(w.id, w)
      n++
      put(w.id, Object.assign({ kind: 'w' }, w))
    }
  }
  for (const id of del)
    if (map.has(id)) {
      map.delete(id)
      put(id, DEL)
      n++
    }
  S.workouts = [...map.values()].sort((x, y) => y.start - x.start)
  let pc = false
  if (d.profile && (d.profile.t || 0) > (S.profile.t || 0)) {
    S.profile = clone(d.profile)
    migrate()
    pc = true
  }
  const dl = S.profile.del || []
  if (del.size > dl.length) {
    S.profile.del = [...del]
    pc = true
  }
  if (pc) put('profile', S.profile)
  if (n || pc) {
    cache()
    render()
  }
  return n
}
export async function bkExport() {
  const name = 'fitlog-' + isoD(Date.now()) + '.json',
    blob = new Blob([JSON.stringify(snap())], { type: 'application/json' })
  if (window.claude && window.claude.use) {
    let dl = null
    try {
      dl = await window.claude.use('downloads')
    } catch (e) {}
    if (dl) {
      try {
        await dl.save({ filename: name, data: JSON.stringify(snap()) })
        toast('已存成備份檔')
      } catch (e) {
        if (!e || e.code !== 'declined') toast('這裡存不了檔案，請改用網址版')
      }
      return
    }
  }
  try {
    const f = new File([blob], name, { type: 'application/json' })
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: '健身紀錄備份' })
      return
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(a.href)
    a.remove()
  }, 1000)
}
/* 狀態列的暫時訊息（同步中…、處理中…）；沒有時由畫面依狀態算出文字 */
export const SYNCMSG = { fb: null, bk: null }
export function fbStat(t) {
  SYNCMSG.fb = t || null
  render()
}
export function bkStat(t) {
  SYNCMSG.bk = t || null
  render()
}
export const fbState = () => FBS,
  bkState = () => BKS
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
