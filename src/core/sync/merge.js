/* 各種同步共用：打包目前資料、算內容指紋、把雲端或備份檔的資料合併進來、狀態列訊息 */
import { S, render, toast } from '../state.js'
import { fmtD, hm } from '../lib.js'
import { DEL, cache, migrate, put } from '../storage.js'
import { clone } from '../data.js'
export const snap = () => ({
  app: 'fitlog',
  v: 1,
  at: Date.now(),
  profile: S.profile,
  workouts: S.workouts,
})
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
