import { esc, nextRow, planRest } from './data.js'
import { navigate } from './nav.js'
import { S, ST, UI, afterRender, ask, dismissToasts, openSheet, render, toast } from './state.js'
import { BWC, bestOf, canE1, e1rm, exById, fmtKg, fmtVol, mmss, newEx, uid, vol } from './lib.js'
import { saveActive, saveProfile, saveWorkout } from './storage.js'
import { flush } from '../ui/motion/springs.js'
import { accordMany } from '../ui/motion/rows.js'
import { ckFx, ckWas } from '../ui/motion/check.js'
import { shWorkout } from '../sheets/workout-detail.jsx'
/* 進行中的訓練：開始、打勾、完成 */
export function keepRest(a, fn) {
  const r = a && a.rest,
    p = r && r.prev,
    y = r && a.ex[r.i],
    py = p && a.ex[p.i]
  fn()
  if (!r || a.rest !== r) return
  const f = (q, z) => {
    if (!q || !z) return
    const k = a.ex.indexOf(z)
    if (k >= 0) {
      q.i = q.e = k
    } else {
      q.e = Math.max(0, Math.min(q.i, a.ex.length - 1))
      q.i = null
    }
  }
  f(r, y)
  f(p, py)
}
export function restFix(a) {
  const r = a && a.rest
  if (!r) return
  const x = a.ex[r.i]
  if (r.i != null && x && x.sets[r.j] && !x.sets[r.j].done) return
  const n = nextRow(a, r.i != null ? r.i : r.e || 0, -1)
  if (n) {
    r.i = n[0]
    r.j = n[1]
    r.e = n[0]
  } else a.rest = null
}
export async function start(name, ex, tpl) {
  if (S.active) {
    const c = await ask('已有進行中的訓練', `「${esc(S.active.name)}」還沒結束。`, [
      ['回到目前的訓練', 'dark'],
      ['放棄它，開始新的'],
      ['取消'],
    ])
    if (c === 0) {
      navigate('workout')
      return
    }
    if (c !== 1) return
  }
  S.active = {
    id: uid('w'),
    name,
    start: Date.now(),
    tpl: tpl || null,
    rest: null,
    ex: ex.map((x, i) => newEx(x.id, x.block, x.sets, x.rr, i === 0)),
  }
  saveActive(true)
  ST.length = 0
  if (location.hash === '#workout') render()
  else navigate('workout')
}
/* 打勾鈕（d3motion-pro：選取時用 pop 520／16、狀態切換要 crossfade 不要瞬間換色）：打勾後整個畫面會重畫，新的按鈕和同一列的輸入框先從舊顏色淡到新顏色（200ms，soft 曲線），再用 pop 彈簧從按下的大小（.88）彈回 1，稍微超過一點再停。減少動態時只淡入淡出 */
/* 12/15 Allen：動畫都不明顯。打勾的圓從 .55 彈到約 1.2 再落回 1（原本從 .88 開始，只有 3% 看不出來） */
export function check(i, j) {
  const a = S.active,
    x = a.ex[i],
    s = x.sets[j]
  if (Date.now() - (UI.ckT || 0) < 350 && UI.ckK === i + '-' + j) return
  UI.ckT = Date.now()
  UI.ckK = i + '-' + j
  /* 打勾前記下按鈕和輸入框的顏色，畫完後從舊顏色過渡（ckFx） */
  const was = ckWas(i, j)
  if (s.done) {
    if (a.rest && a.rest.at === s.at) {
      const p = a.rest.prev
      a.rest = p || null
    }
    s.done = false
    s.at = 0
    s.rest = null
    saveActive()
    flush(render)
    ckFx(i, j, was)
    return
  }
  if (s.r === '' && s.pr !== '') s.r = String(s.pr)
  if (s.kg === '' && s.pk !== '') s.kg = String(s.pk)
  if (!(+s.r > 0)) {
    toast('先填次數')
    afterRender(() => {
      const n = document.getElementById(`r-${i}-${j}`)
      n && n.focus()
    })
    return
  }
  const now = Date.now()
  let lastAt = 0
  a.ex.forEach(y =>
    y.sets.forEach(z => {
      if (z.done && z.at > lastAt) lastAt = z.at
    }),
  )
  s.done = true
  s.at = now
  s.rest = lastAt ? Math.round((now - lastAt) / 1000) : null
  {
    const n = nextRow(a, i, j)
    const pv = a.rest ? { ...a.rest, prev: undefined, beeped: a.rest.beeped } : null
    a.rest = n
      ? {
          at: now,
          target: planRest(a.ex[n[0]], a.ex[n[0]].sets[n[1]]),
          e: n[0],
          i: n[0],
          j: n[1],
          prev: pv,
        }
      : null
  }
  {
    const e = exById(x.id)
    if (canE1(e)) {
      const v = e1rm(x.id, s),
        b = bestOf(x.id)
      if (b && v > Math.max(b.v, x.prT || 0) + 0.05) {
        x.prT = v
        toast(
          `新紀錄！估計 1RM ${fmtKg(Math.round(v * 10) / 10)} kg${BWC[x.id] ? '（含體重）' : ''}`,
          3000,
          'trophy',
        )
      }
    }
  }
  /* 這個動作做完了：收起來，展開下一個還沒做完的 */
  if (x.sets.every(z => z.done)) {
    const n = a.ex.findIndex((y, k) => k > i && y.sets.some(z => !z.done)),
      ids = [...(x.open ? [i] : []), ...(n >= 0 && !a.ex[n].open ? [n] : [])]
    accordMany('act', ids, () => {
      x.open = false
      if (n >= 0) a.ex[n].open = true
      saveActive(true)
      render()
    })
    return
  }
  saveActive(true)
  flush(render)
  ckFx(i, j, was)
}
export async function finish() {
  const a = S.active
  const doneN = a.ex.reduce((n, x) => n + x.sets.filter(s => s.done).length, 0),
    all = a.ex.reduce((n, x) => n + x.sets.length, 0)
  if (!doneN) {
    const c = await ask('還沒完成任何一組', '要放棄這次訓練嗎？紀錄不會儲存。', [
      ['繼續訓練', 'dark'],
      ['放棄這次訓練', 'danger'],
    ])
    if (c === 1) {
      S.active = null
      saveActive(true)
      navigate('train')
    }
    return
  }
  const ex = a.ex
    .map(x => ({
      id: x.id,
      block: x.block,
      sets: x.sets
        .filter(s => s.done)
        .map(s => ({ r: +s.r || 0, kg: s.kg === '' ? '' : +s.kg || 0, rest: s.rest })),
    }))
    .filter(x => x.sets.length)
  let lastAt = 0
  a.ex.forEach(x =>
    x.sets.forEach(s => {
      if (s.done && s.at > lastAt) lastAt = s.at
    }),
  )
  const late =
    lastAt && Date.now() - lastAt > 30 * 60e3 /* 忘了按完成：結束時間以最後一組後 5 分鐘計 */
  const w = {
    id: a.id,
    name: a.name,
    start: a.start,
    end: late ? Math.max(a.start, lastAt + 5 * 60e3) : Date.now(),
    tpl: a.tpl,
    ex,
  }
  const prs = []
  for (const x of ex) {
    const e = exById(x.id)
    if (!canE1(e)) continue
    const prev = bestOf(x.id),
      cur = Math.max(0, ...x.sets.map(s => e1rm(x.id, s)))
    if (prev && cur > prev.v + 0.05)
      prs.push({ id: x.id, v: Math.round(cur * 10) / 10, d: Math.round((cur - prev.v) * 10) / 10 })
  }
  if (prs.length) w.pr = prs
  const c = await ask(
    '完成訓練？',
    `${mmss((w.end - w.start) / 1000)} · ${doneN} 組 · ${fmtVol(vol(w))} kg${late ? `<br>最後一組已經過了 ${(m => (m > 90 ? Math.round(m / 6) / 10 + ' 小時' : m + ' 分鐘'))(Math.round((Date.now() - lastAt) / 60e3))}，結束時間記為最後一組後 5 分鐘。` : ''}${all > doneN ? `<br>還沒打勾的 ${all - doneN} 組不會記錄。` : ''}`,
    [['完成並儲存', 'dark'], ['繼續訓練']],
  )
  if (c !== 0) return
  S.workouts.push(w)
  S.workouts.sort((x, y) => y.start - x.start)
  saveWorkout(w)
  if (a.tpl) {
    const t = S.profile.tpls.find(t => t.id === a.tpl)
    if (t) {
      t.last = w.end
      if (!t.sample)
        t.ex.forEach(te => {
          const ax = a.ex.find(y => y.id === te.id)
          if (ax && ax.rr) te.rr = ax.rr
        })
      saveProfile()
    }
  }
  S.active = null
  saveActive(true)
  UI.after = () => {
    dismissToasts()
    openSheet(() => shWorkout(w.id, true))
  }
  navigate('train')
}
export function tplFromW(w) {
  const t = {
    id: uid('t'),
    name: w.name,
    last: 0,
    ex: w.ex.map(x => ({
      id: x.id,
      block: x.block || '',
      rr: x.rr,
      sets: x.sets.map(s => ({ r: s.r, kg: s.kg })),
    })),
  }
  S.profile.tpls.unshift(t)
  saveProfile()
  return t
}
