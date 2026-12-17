import { S, UI, openSheet, replaceSheet, toast } from './state.js'
import { canE1, dk, e1rm, exById, fmtD, fmtKg, hm, isoD, k2iso, lastOf, uid } from './lib.js'
import { shPast } from '../sheets/past-workout.jsx'
import { shWorkout } from '../sheets/workout-detail.jsx'
import { saveProfile, saveWorkout } from './storage.js'
/* 補登與編輯過去的紀錄 */
export function pStart(P) {
  const t = new Date(P.date + 'T' + (P.time || '00:00')).getTime()
  return isNaN(t) ? NaN : t
}
export function lastBefore(id, t, skip) {
  for (const w of S.workouts) {
    if (w.id === skip || w.start >= t) continue
    const x = w.ex.find(x => x.id === id)
    if (x && x.sets.length) return x.sets
  }
  return null
}
/* 12/13 Allen：補登從範本帶入時要填好上次的重量；補登日期之前沒做過，就用最近一次的 */
export function pPrev(id, t) {
  const skip = UI.P && UI.P.id,
    b = lastBefore(id, t, skip)
  if (b) return b
  const l = lastOf(id, skip)
  return l ? l.sets : null
}
export function pSets(id, t, tplSets) {
  const prev = pPrev(id, t),
    base =
      tplSets && tplSets.length
        ? tplSets
        : prev || [
            { r: '', kg: '' },
            { r: '', kg: '' },
            { r: '', kg: '' },
          ]
  return base.map((s, j) => {
    const p = prev && prev[Math.min(j, prev.length - 1)]
    const r = p ? p.r : s.r,
      kg = p ? p.kg : s.kg
    return {
      r: r === '' || r == null ? '' : String(r),
      kg: kg === '' || kg == null ? '' : fmtKg(kg),
    }
  })
}
export function pSum(x, e) {
  const f = x.sets.filter(s => +s.r > 0),
    n = f.length,
    miss = x.sets.length - n,
    u = e.u === 's' ? ' 秒' : ' 下'
  if (!n) return `${x.sets.length} 組 · 還沒填`
  const r = f.map(s => +s.r),
    k = f.map(s => parseFloat(s.kg)).filter(v => v > 0),
    lo = Math.min(...r),
    hi = Math.max(...r)
  return `${n} 組 · ${lo === hi ? lo : lo + '–' + hi}${u}${k.length ? ' · ' + fmtKg(Math.max(...k)) + ' kg' : e.eq !== 'bw' ? ' · 重量未填' : ''}${miss ? ` · ${miss} 組未填` : ''}`
}
export function pNew(k) {
  const today = isoD(Date.now())
  let date = k ? k2iso(k) : today
  if (date > today) date = today
  const dr = UI.P && !UI.P.id && UI.P.ex.length ? UI.P : null,
    P = dr || { id: null, name: '', tpl: null, min: '60', ex: [] }
  if (!dr || dr.date !== date) {
    if (date === today) {
      const t = new Date(Date.now() - 60 * 6e4)
      t.setMinutes(Math.floor(t.getMinutes() / 15) * 15, 0, 0)
      P.time = isoD(t.getTime()) === today ? hm(t.getTime()) : '00:00'
    } else P.time = '18:00'
  }
  P.date = date
  UI.P = P
  openSheet(shPast)
}
export function pEdit(id) {
  const w = S.workouts.find(w => w.id === id)
  if (!w) return
  UI.P = {
    id: w.id,
    name: w.name,
    tpl: w.tpl || null,
    date: isoD(w.start),
    time: hm(w.start),
    min: String(Math.max(1, Math.round(((w.end || w.start) - w.start) / 6e4))),
    ex: w.ex.map(x => ({
      id: x.id,
      block: x.block || '',
      rr: x.rr,
      sets: x.sets.map(s => ({
        r: String(s.r ?? ''),
        kg: s.kg === '' || s.kg == null ? '' : fmtKg(s.kg),
        rest: s.rest,
      })),
    })),
  }
  openSheet(shPast)
}
export function prFor(w) {
  const prs = []
  for (const x of w.ex) {
    const e = exById(x.id)
    if (!canE1(e)) continue
    let b = 0
    for (const o of S.workouts) {
      if (o.id === w.id || o.start >= w.start) continue
      const y = o.ex.find(y => y.id === x.id)
      if (y)
        y.sets.forEach(s => {
          const v = e1rm(x.id, s)
          if (v > b) b = v
        })
    }
    const cur = Math.max(0, ...x.sets.map(s => e1rm(x.id, s)))
    if (b && cur > b + 0.05)
      prs.push({ id: x.id, v: Math.round(cur * 10) / 10, d: Math.round((cur - b) * 10) / 10 })
  }
  return prs
}
export function redoPR(ids, st) {
  ids = new Set(ids)
  for (const w of S.workouts) {
    if (w.start <= st || !w.ex.some(x => ids.has(x.id))) continue
    const n = prFor(w),
      o = JSON.stringify(w.pr || [])
    if (JSON.stringify(n) !== o) {
      if (n.length) w.pr = n
      else delete w.pr
      saveWorkout(w)
    }
  }
}
export async function pSave() {
  const P = UI.P
  if (!P) return
  const st = pStart(P),
    now = Date.now()
  if (isNaN(st)) {
    toast('請選擇日期和時間')
    return
  }
  if (st > now) {
    toast('時間不能晚於現在')
    return
  }
  const min = Math.min(600, Math.max(1, parseInt(P.min, 10) || 60))
  const ex = P.ex
    .map(x => ({
      id: x.id,
      block: x.block || '',
      ...(x.rr ? { rr: x.rr } : {}),
      sets: x.sets
        .filter(s => +s.r > 0)
        .map(s => ({ r: +s.r, kg: s.kg === '' ? '' : +s.kg || 0, rest: s.rest ?? null })),
    }))
    .filter(x => x.sets.length)
  if (!ex.length) {
    toast('至少要填一組次數')
    return
  }
  const old = P.id && S.workouts.find(w => w.id === P.id)
  const w = {
    id: P.id || uid('w'),
    name: (P.name || '').trim() || '自由訓練 ' + fmtD(st),
    start: st,
    end: Math.min(now, st + min * 6e4),
    tpl: P.tpl || null,
    ex,
  }
  if (old) w.tpl = old.tpl || null
  if (!old || old.manual) w.manual = true
  S.workouts = S.workouts.filter(o => o.id !== w.id)
  S.workouts.push(w)
  S.workouts.sort((x, y) => y.start - x.start)
  {
    const prs = prFor(w)
    if (prs.length) w.pr = prs
  }
  saveWorkout(w)
  redoPR(
    ex.map(x => x.id).concat(old ? old.ex.map(x => x.id) : []),
    old ? Math.min(old.start, st) : st,
  )
  if (w.tpl) {
    const t = S.profile.tpls.find(t => t.id === w.tpl)
    if (t && (t.last || 0) < w.end) {
      t.last = w.end
      saveProfile()
    }
  }
  UI.P = null
  UI.day = dk(st)
  const how = old ? 'edit' : 'past'
  replaceSheet(() => shWorkout(w.id, how))
}

/* ---------- sheets ---------- */
