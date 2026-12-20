import { CK, S, render, toast } from './state.js'
import { STARTER, SV, clone, fixMus } from './data.js'
import { uid } from './lib.js'
import { bkMark } from './sync.js'
/* 存檔：這台裝置的 localStorage，在 Claude 裡打開時另外同步到 Claude 帳號 */
export function migrate() {
  const p = S.profile
  p.custom = p.custom || []
  p.tpls = p.tpls || []
  p.notes = p.notes || {}
  p.custom.forEach(e => {
    e.p = fixMus(e.p || [])
    e.s = fixMus(e.s || [])
    if (!e.p.length) e.p = ['chest']
  })
  if ((p.sv || 0) < SV) {
    const old = new Map(p.tpls.filter(t => t.sample).map(t => [t.id, t]))
    const nu = clone(STARTER)
    nu.forEach(t => {
      const o = old.get(t.id)
      if (o) t.last = o.last || 0
    })
    p.tpls = p.tpls.filter(t => !t.sample).concat(nu)
    p.sv = SV
  }
  /* 範例不能刪：少了哪個就照原本的順序補回來 */
  {
    const sid = new Set(STARTER.map(t => t.id))
    p.tpls.forEach(t => {
      if (!t.sample && sid.has(t.id)) t.id = uid('t')
    })
  }
  {
    const have = new Map(p.tpls.filter(t => t.sample).map(t => [t.id, t]))
    if (STARTER.some(t => !have.has(t.id))) {
      const ids = new Set(STARTER.map(t => t.id))
      p.tpls = p.tpls
        .filter(t => !t.sample)
        .concat(
          STARTER.map(t => have.get(t.id) || clone(t)),
          [...have.values()].filter(t => !ids.has(t.id)),
        )
    }
  }
}
export function cache() {
  try {
    localStorage.setItem(
      CK,
      JSON.stringify({
        profile: S.profile,
        active: S.active,
        activeT: S.activeT,
        workouts: S.workouts,
      }),
    )
  } catch (e) {}
}
export function loadCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CK) || 'null')
    if (c) {
      if (c.profile) S.profile = c.profile
      S.active = c.active || null
      S.activeT = c.activeT || 0
      S.workouts = c.workouts || []
    }
  } catch (e) {}
  migrate()
}
export const Q = {}
export function put(key, data) {
  cache()
  if (S.mode !== 'db') return
  const q = Q[key] || (Q[key] = { busy: false, next: null })
  q.next = data
  pump(key)
}
export async function pump(key) {
  const q = Q[key]
  if (q.busy || !q.next) return
  const data = q.next
  q.next = null
  q.busy = true
  try {
    const ref = S.db.collection('data/users/' + S.uid).doc(key)
    data === DEL ? await ref.delete() : await ref.set(data)
  } catch (e) {
    if (e && e.code === 'quota_exceeded') toast('雲端空間已滿，這筆只存在這台裝置')
  }
  q.busy = false
  if (q.next) pump(key)
}
export const DEL = {}
export function saveProfile() {
  S.profile.t = Date.now()
  put('profile', S.profile)
  bkMark()
}
export let at = 0
export function saveActive(now) {
  S.activeT = Date.now()
  clearTimeout(at)
  const go = () => put('active', { a: S.active, t: S.activeT })
  if (now) go()
  else {
    cache()
    at = setTimeout(go, 700)
  }
}
export function saveWorkout(w) {
  w.t = Date.now()
  put(w.id, Object.assign({ kind: 'w' }, w))
  bkMark()
}
export async function connect() {
  const use = window.claude && window.claude.use
  if (!use) {
    render()
    return
  }
  let db = null,
    uid = null
  try {
    db = await window.claude.use('db')
    const u = await window.claude.use('user')
    uid = u ? await u.id() : null
  } catch (e) {
    db = null
  }
  if (!db || !uid) {
    render()
    return
  }
  S.db = db
  S.uid = uid
  S.note = '同步中…'
  render()
  const col = db.collection('data/users/' + uid)
  const timer = new Promise(r => setTimeout(() => r('timeout'), 10000))
  try {
    const got = await Promise.race([
      Promise.all([
        col.doc('profile').get(),
        col.doc('active').get(),
        col.where('kind', '==', 'w').get(),
      ]),
      timer,
    ])
    if (got === 'timeout') {
      S.note = '雲端暫時連不上，先存在這台裝置'
      render()
      return
    }
    const [p, a, ws] = got
    S.mode = 'db'
    const dp = p.exists ? p.data() : null
    if (dp && (dp.t || 0) >= (S.profile.t || 0)) S.profile = clone(dp)
    else if (S.profile.t) put('profile', S.profile)
    migrate()
    const da = a.exists ? a.data() : null
    if (da && (da.t || 0) >= S.activeT) {
      S.active = da.a ? clone(da.a) : null
      S.activeT = da.t || 0
    } else if (S.activeT) put('active', { a: S.active, t: S.activeT })
    const del = new Set(S.profile.del || [])
    const map = new Map()
    ws.docs.forEach(d => {
      const w = clone(d.data())
      w.id = d.id
      if (!del.has(w.id)) map.set(w.id, w)
    })
    S.workouts.forEach(w => {
      if (del.has(w.id)) return
      const r = map.get(w.id)
      if (!r || (w.t || 0) > (r.t || 0)) {
        map.set(w.id, w)
        put(w.id, Object.assign({ kind: 'w' }, w))
      }
    })
    S.workouts = [...map.values()].sort((x, y) => y.start - x.start)
    S.note = '已同步到你的 Claude 帳號，換裝置也看得到'
    cache()
    render()
  } catch (e) {
    S.mode = 'local'
    S.note = '雲端暫時連不上，先存在這台裝置'
    render()
  }
}
