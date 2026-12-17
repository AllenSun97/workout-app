import { S } from './state.js'
import { MK } from './data.js'
import { allEx, exById } from './lib.js'
/* 推算：每週有效組數、平衡、恢復、連續週數 */
export const DAY = 864e5
/* weekly effective sets: primary 1, secondary 0.5; sets under 5 reps don't count; past 10 sets per muscle per session count half */
export const VOL = {
  chest: [10, 20],
  lats: [10, 20],
  quads: [10, 18],
  glutes: [8, 16],
  hams: [8, 16],
  sdelt: [8, 20],
  rdelt: [6, 16],
  biceps: [8, 16],
  triceps: [8, 16],
  calves: [8, 16],
  traps: [6, 12],
  abs: [6, 12],
  fdelt: [0, 8],
  lowback: [0, 10],
}
export const VK = Object.keys(VOL),
  PRI = ['rdelt', 'hams', 'lats']
export const wIn = days => {
  const t = Date.now() - days * DAY
  return S.workouts.filter(w => w.start >= t)
}
export function weekVol(days = 14) {
  const v = {}
  MK.forEach(m => (v[m] = 0))
  const ws = wIn(days)
  if (!ws.length) return v
  const first = Math.min(...S.workouts.map(w => w.start)),
    span = Math.min(days, Math.max(7, (Date.now() - first) / DAY))
  for (const w of ws) {
    const per = {}
    for (const x of w.ex) {
      const e = exById(x.id),
        n = x.sets.filter(z => e.u === 's' || (+z.r || 0) >= 5).length
      if (!n) continue
      e.p.forEach(m => (per[m] = (per[m] || 0) + n))
      e.s.forEach(m => {
        if (!e.p.includes(m)) per[m] = (per[m] || 0) + n * 0.5
      })
    }
    for (const m in per)
      if (m in v) {
        const t = per[m]
        v[m] += t > 10 ? 10 + (t - 10) * 0.5 : t
      }
  }
  for (const m in v) v[m] = (v[m] * 7) / span
  return v
}
export function vstat(m, x) {
  const r = VOL[m]
  if (!r) return 'na'
  const [lo, hi] = r
  if (x > hi) return 'hi'
  if (!lo) return 'ok'
  if (x < lo / 2) return 'low2'
  if (x < lo) return 'low'
  return 'ok'
}
export const VST = { low2: '明顯不足', low: '偏少', ok: '剛好', hi: '偏多', na: '沒有建議值' }
export const enough = () => wIn(14).length >= 2
export function deficits(v) {
  if (!enough()) return []
  v = v || weekVol()
  return VK.filter(m => VOL[m][0] && v[m] < VOL[m][0])
    .sort(
      (a, b) =>
        (vstat(a, v[a]) === 'low2' ? 0 : 1) - (vstat(b, v[b]) === 'low2' ? 0 : 1) ||
        (PRI.includes(b) ? 1 : 0) - (PRI.includes(a) ? 1 : 0) ||
        v[a] / VOL[a][0] - v[b] / VOL[b][0],
    )
    .slice(0, 2)
}
/* exercises to fix a weak muscle: it must be a primary mover; favour what you already do and own */
export function sugFor(m, k = 2) {
  const used = {},
    eqs = new Set()
  S.workouts.forEach(w =>
    w.ex.forEach(x => {
      used[x.id] = (used[x.id] || 0) + 1
      eqs.add(exById(x.id).eq)
    }),
  )
  return allEx()
    .filter(e => e.p.includes(m))
    .map(e => ({
      e,
      sc:
        (used[e.id] ? 3 + Math.min(used[e.id], 5) * 0.2 : 0) +
        (eqs.has(e.eq) ? 1 : 0) +
        (e.p.length === 1 ? 0.6 : 0) +
        (e.k === 'i' || e.k === 'a' ? 0.3 : 0),
    }))
    .sort((a, b) => b.sc - a.sc)
    .slice(0, k)
    .map(o => o.e)
}
export const dose = e =>
  e.u === 's'
    ? '3 組 × 30–45 秒'
    : e.k === 'C'
      ? '3 組 × 6–10 下'
      : e.k === 'c'
        ? '3 組 × 8–12 下'
        : '3 組 × 10–15 下'
export const doseR = e =>
  e.u === 's' ? [30, 60] : e.k === 'C' ? [6, 8] : e.k === 'c' ? [8, 12] : [10, 15]
/* push/pull and front/back leg balance over 4 weeks */
export const VPULL = new Set([
    'pullup',
    'chinup',
    'hpullup',
    'apull',
    'latwide',
    'latnarrow',
    'latsingle',
  ]),
  HPULL = new Set([
    'seatrow',
    'singlerow',
    'dbrow',
    'csrow',
    'bbrow',
    'revrow',
    'landrow',
    'tbar',
    'highrow',
    'mrow',
    'invrow',
    'renegade',
  ]),
  KFLEX = new Set(['lcurl', 'scurl', 'nordic'])
export function balance() {
  const ws = wIn(28)
  if (ws.length < 2) return null
  let push = 0,
    pull = 0,
    vp = 0,
    hp = 0,
    kf = 0,
    q = 0,
    h = 0
  const t14 = Date.now() - 14 * DAY
  for (const w of ws)
    for (const x of w.ex) {
      const e = exById(x.id),
        n = x.sets.length
      if (e.p.some(m => m === 'chest' || m === 'fdelt' || m === 'triceps')) push += n
      if (e.p.some(m => m === 'lats' || m === 'rdelt' || m === 'biceps')) pull += n
      if (VPULL.has(x.id)) vp += n
      if (HPULL.has(x.id)) hp += n
      if (KFLEX.has(x.id) && w.start >= t14) kf += n
      if (e.p.includes('quads')) q += n
      else if (e.s.includes('quads')) q += n * 0.5
      if (e.p.includes('hams')) h += n
      else if (e.s.includes('hams')) h += n * 0.5
    }
  const out = []
  if (push || pull)
    out.push({
      n: '拉與推',
      v: `拉 ${pull}：推 ${push} 組`,
      s: !push || pull >= push * 0.8 ? 'ok' : pull >= push * 0.6 ? 'low' : 'low2',
      tip: '拉的組數至少要有推的八成，加划船或面拉，保護肩膀。',
      ok: '拉和推差不多，肩膀前後平衡。',
    })
  if (q || h) {
    const r = h ? q / h : 9
    out.push({
      n: '大腿前側與後側',
      v: h ? `${Math.round(r * 10) / 10}：1` : '只有前側',
      s: r <= 1.5 ? 'ok' : r <= 2 ? 'low' : 'low2',
      tip: '股四頭的量比腿後多太多，加腿彎舉或羅馬尼亞硬舉。',
      ok: '前後側比例在 1.5：1 以內。',
    })
  }
  out.push({
    n: '屈膝的腿後動作',
    v: kf ? `近兩週 ${kf} 組` : '近兩週沒有',
    s: kf ? 'ok' : 'low',
    tip: '腿後只靠硬舉類不夠，每週加一個腿彎舉或北歐腿彎舉。',
    ok: '有練到腿彎舉這類動作。',
  })
  if (vp || hp)
    out.push({
      n: '垂直拉與水平拉',
      v: `下拉 ${vp}／划船 ${hp} 組`,
      s: vp && hp ? 'ok' : 'low',
      tip: vp
        ? '只有下拉沒有划船，加一個划船練背的厚度。'
        : '只有划船沒有下拉，加引體向上或滑輪下拉練背的寬度。',
      ok: '下拉和划船都有。',
    })
  return out
}
/* fatigue model: each set adds fatigue that decays with a muscle-specific time constant (hours) */
export const TAU = {
  forearm: 48,
  calves: 48,
  abs: 48,
  hipflex: 48,
  abd: 48,
  biceps: 54,
  triceps: 54,
  fdelt: 54,
  sdelt: 54,
  rdelt: 54,
  traps: 54,
  chest: 60,
  lats: 60,
  add: 60,
  quads: 72,
  glutes: 72,
  hams: 72,
  lowback: 72,
}
export const ECC = new Set([
  'rdl',
  'dbrdl',
  'deadlift',
  'bss',
  'lunge',
  'dbfly',
  'pullover',
  'inccurl',
  'ohext',
  'skull',
  'nordic',
  'slrdl',
  'gm',
])
export function recovery() {
  const now = Date.now(),
    F = {},
    last = {},
    seen = {},
    first = S.workouts.length ? Math.min(...S.workouts.map(w => w.start)) : now
  MK.forEach(m => {
    F[m] = 0
    last[m] = 0
  })
  for (const w of S.workouts.slice().sort((a, b) => a.start - b.start)) {
    const end = w.end || w.start,
      t = (now - end) / 36e5
    for (const x of w.ex) {
      const e = exById(x.id),
        pv = seen[x.id],
        isNew = w.start - first >= 28 * DAY && (!pv || w.start - pv > 28 * DAY)
      /* 新動作（重複訓練效應）：累積滿 28 天紀錄後才判斷 */ seen[x.id] = w.start
      const k = Math.min(x.sets.length, 12) * (ECC.has(x.id) ? 1.25 : 1) * (isNew ? 1.5 : 1)
      for (const m of e.p.concat(e.s.filter(m => !e.p.includes(m)))) {
        if (!(m in F)) continue
        if (end > last[m]) last[m] = end
        if (t >= 0 && t <= 168)
          F[m] += (e.p.includes(m) ? 1 : 0.5) * k * Math.exp((-3 * t) / TAU[m])
      }
    }
  }
  const r = {}
  MK.forEach(m => {
    const f = F[m],
      left = f > 0.5 ? Math.ceil((TAU[m] / 3) * Math.log(f / 0.5)) : 0
    r[m] = {
      pct: left ? Math.max(1, Math.min(99, 100 - left)) : 100,
      left,
      last: last[m],
    } /* 12/9 運動科學審查：百分比只由剩餘時數決定（1% ≈ 1 小時），跨肌群一致 */
  })
  return r
}
export const RG = p =>
  p >= 100 ? ['#22b37a', '#7fe3b9'] : p >= 60 ? ['#e8962a', '#f8d27c'] : ['#e5484d', '#f7998a']
export const HL = r => {
  const c = Math.cos(Math.PI / 6) * r,
    h = r / 2,
    f = v => v.toFixed(2)
  return {
    d: `M${f(100 - c)} ${f(100 + h)}A${r} ${r} 0 0 1 ${f(100 - h)} ${f(100 - c)}`,
    g: `x1="${f(100 - c)}" y1="${f(100 + h)}" x2="${f(100 - h)}" y2="${f(100 - c)}"`,
  }
}
export const TW = 21
export const ARCR = r => {
  const k = r * Math.SQRT1_2
  return `M${(100 - k).toFixed(2)} ${(100 + k).toFixed(2)}A${r} ${r} 0 1 1 ${(100 + k).toFixed(2)} ${(100 + k).toFixed(2)}`
}
export function weekStart(t) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d.getTime()
}
export function streak() {
  const ws = new Set(S.workouts.map(w => weekStart(w.start)))
  let k = weekStart(Date.now())
  if (!ws.has(k)) {
    const d = new Date(k)
    d.setDate(d.getDate() - 7)
    k = d.getTime()
  }
  let n = 0
  while (ws.has(k)) {
    n++
    const d = new Date(k)
    d.setDate(d.getDate() - 7)
    k = d.getTime()
  }
  return n
}
export function curEx(a) {
  let bi = -1,
    bt = 0
  a.ex.forEach((x, i) =>
    x.sets.forEach(s => {
      if (s.done && s.at > bt) {
        bt = s.at
        bi = i
      }
    }),
  )
  if (bi >= 0 && a.ex[bi].sets.some(s => !s.done)) return bi
  const i = a.ex.findIndex(x => x.sets.some(s => !s.done))
  return i >= 0 ? i : Math.max(0, bi)
}

/* ---------- views ---------- */
export const ARC = 'M42.02 157.98A82 82 0 1 1 157.98 157.98'
