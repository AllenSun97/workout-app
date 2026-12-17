import { S, renderSheet, toast } from '../state.js'
import { $ } from '../lib.js'
import { bkHash, fbStat, restoreFrom, snap } from './merge.js'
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
export const fbState = () => FBS
