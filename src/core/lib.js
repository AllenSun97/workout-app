import { LIB, M, restFor } from './data.js'
import { S } from './state.js'
/* 共用的小工具：格式、查動作、單位、進步建議 */
export const $ = s => document.querySelector(s),
  RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export const exById = id =>
  LIB.find(e => e.id === id) ||
  S.profile.custom.find(e => e.id === id) || { id, n: '（已刪除的動作）', eq: 'bw', p: [], s: [] }
export const allEx = () => LIB.concat(S.profile.custom)
export const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const pad = n => String(n).padStart(2, '0')
export const mmss = s => {
  s = Math.max(0, Math.floor(s))
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60)
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`
}
export const dk = t => {
  const d = new Date(t)
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()
}
export const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六']
export const fmtD = t => {
  const d = new Date(t)
  return `${d.getMonth() + 1}/${d.getDate()} ${WD[d.getDay()]}`
}
export const fmtKg = v => {
  const n = +v
  return Number.isFinite(n) ? (Math.round(n * 100) / 100).toString() : ''
}
export const fmtSet = (s, e) =>
  s.kg !== '' && +s.kg > 0
    ? `${s.r}${e && e.u === 's' ? ' 秒' : ''} × ${fmtKg(s.kg)} kg`
    : `${s.r} ${e && e.u === 's' ? '秒' : '次'}`
/* bodyweight share lifted in common bodyweight moves (Suprak 2011 for push-ups) */
export const BWC = {
  pullup: 0.95,
  chinup: 0.95,
  hpullup: 0.95,
  negpull: 0.95,
  dip: 0.9,
  'weighted-dip': 0.9,
  pushup: 0.65,
  widepush: 0.65,
  diamond: 0.65,
  decpush: 0.7,
  incpush: 0.45,
  kneepush: 0.5,
  invrow: 0.5,
  benchdip: 0.5,
}
export const loadKg = (id, kg) =>
  (+kg || 0) + (BWC[id] && +S.profile.bw > 0 ? S.profile.bw * BWC[id] : 0)
export const vol = w =>
  w.ex.reduce(
    (a, x) =>
      exById(x.id).u === 's'
        ? a
        : a + x.sets.reduce((b, s) => b + (+s.r || 0) * loadKg(x.id, s.kg), 0),
    0,
  )
export const nSets = w => w.ex.reduce((a, x) => a + x.sets.length, 0)
export const fmtVol = v =>
  v >= 10000 ? (v / 1000).toFixed(1) + 'k' : Math.round(v).toLocaleString()
export const ago = t => {
  if (!t || t < 1e12) return '–'
  const d = Math.floor((Date.now() - t) / 864e5)
  if (d < 1) return '今天'
  if (d < 2) return '昨天'
  if (d < 30) return d + ' 天前'
  if (d < 365) return Math.floor(d / 30) + ' 個月前'
  return Math.floor(d / 365) + ' 年前'
}
export const BSKIP = new Set([
  'hair',
  'head',
  'hands',
  'feet',
  'ankles',
  'knees',
  'neck',
  'tibialis',
])
export const M2S = {
  chest: { f: ['chest'] },
  lats: { b: ['upper-back'] },
  traps: { f: ['trapezius'], b: ['trapezius'] },
  lowback: { b: ['lower-back'] },
  fdelt: { f: ['deltoids'] },
  sdelt: { f: ['deltoids'], b: ['deltoids'] },
  rdelt: { b: ['deltoids'] },
  biceps: { f: ['biceps'] },
  triceps: { f: ['triceps'], b: ['triceps'] },
  forearm: { f: ['forearm'], b: ['forearm'] },
  abs: { f: ['abs', 'obliques'] },
  quads: { f: ['quadriceps'] },
  hams: { b: ['hamstring'] },
  glutes: { b: ['gluteal'] },
  abd: { b: ['gluteal'] },
  add: { f: ['adductors'], b: ['adductors'] },
  calves: { f: ['calves'], b: ['calves'] },
  hipflex: {},
}
export const S2M = {
  f: {
    chest: 'chest',
    trapezius: 'traps',
    deltoids: 'sdelt',
    biceps: 'biceps',
    triceps: 'triceps',
    forearm: 'forearm',
    abs: 'abs',
    obliques: 'abs',
    quadriceps: 'quads',
    adductors: 'add',
    calves: 'calves',
  },
  b: {
    trapezius: 'traps',
    deltoids: 'rdelt',
    'upper-back': 'lats',
    triceps: 'triceps',
    'lower-back': 'lowback',
    forearm: 'forearm',
    gluteal: 'glutes',
    adductors: 'add',
    hamstring: 'hams',
    calves: 'calves',
  },
}
export const musc = e =>
  e.p
    .concat(e.s)
    .filter((m, i, a) => a.indexOf(m) === i)
    .map(m => M[m])
    .filter(Boolean)
    .join('、')
export function lastOf(id, skip) {
  for (const w of S.workouts) {
    if (w.id === skip) continue
    const x = w.ex.find(x => x.id === id)
    if (x && x.sets.length) return { w, sets: x.sets }
  }
  return null
}
/* estimated 1RM (Epley); only meaningful for compound lifts at 10 reps or fewer */
export const e1rm = (id, s) => {
  const e = exById(id),
    r = +s.r || 0,
    kg = loadKg(id, s.kg)
  if (!kg || !r || r > 10 || e.u === 's') return 0
  return r === 1 ? kg : kg * (1 + r / 30)
}
export const canE1 = e => (e.k === 'C' || e.k === 'c') && e.u !== 's'
export function bestOf(id, skip) {
  let b = null
  for (const w of S.workouts) {
    if (w.id === skip) continue
    const x = w.ex.find(x => x.id === id)
    if (!x) continue
    for (const s of x.sets) {
      const v = e1rm(id, s)
      if (v && (!b || v > b.v)) b = { v, s, w }
    }
  }
  return b
}
/* rep ranges for double progression */
export const RR = [
    [4, 6],
    [6, 8],
    [8, 12],
    [10, 15],
    [12, 20],
  ],
  RRS = [
    [20, 40],
    [30, 60],
    [45, 90],
  ]
export const rrFor = (e, r) => {
  if (e.u === 's') return r <= 30 ? [20, 40] : r <= 60 ? [30, 60] : [45, 90]
  r = +r || 10
  return r <= 5 ? [4, 6] : r <= 8 ? [6, 8] : r <= 11 ? [8, 12] : r <= 14 ? [10, 15] : [12, 20]
}
export const incFor = e =>
  e.eq === 'bw'
    ? 0
    : e.eq === 'db' || e.eq === 'kb'
      ? 2
      : e.p.some(m => m === 'quads' || m === 'hams' || m === 'glutes') && e.eq !== 'cable'
        ? 5
        : 2.5
/* progression suggestion from the last session of this exercise */
export function progress(id, rr) {
  const e = exById(id),
    p = lastOf(id)
  if (!p || !rr) return null
  const [lo, hi] = rr
  const work = p.sets.filter(s => +s.r > 0)
  if (!work.length) return null
  const allTop = work.every(s => +s.r >= hi),
    inc = incFor(e),
    kg = Math.max(...work.map(s => +s.kg || 0))
  if (allTop && inc && kg > 0)
    return {
      up: true,
      kg: kg + inc,
      lo,
      txt: `上次每組都做到 ${hi} ${unit(e)}，這次加重到 ${fmtKg(kg + inc)} kg，從 ${lo} ${unit(e)}開始`,
    }
  if (allTop)
    return {
      up: true,
      lo,
      txt:
        e.u === 's'
          ? `上次每組都撐到 ${hi} 秒，這次每組加 10 秒`
          : `上次每組都做到 ${hi} 下，這次加負重或改難一點的變化`,
    }
  return { up: false, txt: `每組都做到 ${hi} ${unit(e)}，下次就加重` }
}
export const bestSet = sets =>
  sets.reduce(
    (b, s) =>
      (+s.kg || 0) > (+b.kg || 0) || ((+s.kg || 0) === (+b.kg || 0) && (+s.r || 0) > (+b.r || 0))
        ? s
        : b,
    sets[0],
  )
export function mkSets(id, tplSets, rr) {
  const prev = lastOf(id)
  const base =
    tplSets && tplSets.length
      ? tplSets
      : prev
        ? prev.sets
        : [
            { r: 10, kg: '' },
            { r: 10, kg: '' },
            { r: 10, kg: '' },
          ]
  const pg = rr && progress(id, rr)
  return base.map((s, j) => {
    const p = prev && prev.sets[Math.min(j, prev.sets.length - 1)]
    let pr = p ? p.r : (s.r ?? ''),
      pk = p
        ? p.kg !== '' && p.kg != null
          ? fmtKg(p.kg)
          : ''
        : s.kg !== '' && s.kg != null
          ? fmtKg(s.kg)
          : ''
    if (pg && pg.up && pg.kg) {
      pk = fmtKg(pg.kg)
      pr = pg.lo
    }
    return Object.assign(
      { r: '', kg: pk, pr, pk, done: false, at: 0, rest: null },
      pk !== '' ? { kp: 1 } : {},
    )
  })
}
export const unit = e => (e.u === 's' ? '秒' : '下'),
  numIn = v => v.replace(',', '.').replace(/[^0-9.]/g, ''),
  byLast = (a, b) => (b.last || 0) - (a.last || 0),
  tplsUsed = () =>
    S.profile.tpls.filter(t => t.ex.length).sort((x, y) => byLast(x, y) || x.sample - y.sample),
  nextRR = (e, cur) => {
    const o = e.u === 's' ? RRS : RR,
      k = o.findIndex(r => r[0] === cur[0] && r[1] === cur[1])
    return o[(k + 1) % o.length]
  },
  reTarget = (r, v) => {
    r.target = v
    r.beeped = (Date.now() - r.at) / 1000 > v
  }
export const newEx = (id, block, sets, rr0, open) => {
  const e = exById(id),
    prev = lastOf(id),
    rr =
      rr0 ||
      rrFor(
        e,
        (sets && sets[0] && sets[0].r) || (prev && prev.sets[0].r) || (e && e.k === 'i' ? 12 : 10),
      )
  return { id, block: block || '', rest: restFor(e), rr, open: !!open, sets: mkSets(id, sets, rr) }
}
export const p2 = n => String(n).padStart(2, '0')
export const isoD = t => {
  const d = new Date(t)
  return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())
}
export const hm = t => {
  const d = new Date(t)
  return p2(d.getHours()) + ':' + p2(d.getMinutes())
}
export function k2iso(k) {
  const [y, m, d] = k.split('-')
  return y + '-' + p2(m) + '-' + p2(d)
}
export function moOf(k) {
  const p = k2iso(k).split('-'),
    n = new Date()
  return (n.getFullYear() - +p[0]) * 12 + n.getMonth() + 1 - +p[1]
}
