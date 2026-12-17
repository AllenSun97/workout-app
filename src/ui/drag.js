/* 長按拖曳排序（範本、訓練中、補登的動作）。照原本 App 的做法直接動 DOM 的 transform，放開後才改資料、交給 React 重畫 */
import { S, UI, render } from '../core/state.js'
import { RM } from '../core/lib.js'
import { saveActive, saveProfile } from '../core/storage.js'
import { keepRest } from '../core/workout.js'
import { curTpl } from '../core/actions.js'

export const DG = { t: 0, on: null, sup: false }
function dgMove(arr, f, t) {
  const [x] = arr.splice(f, 1)
  arr.splice(t, 0, x)
  return x
}
function dgCommit(key, f, t) {
  if (key === 'tpl') {
    const c = curTpl()
    if (!c || c.sample) return
    dgMove(c.ex, f, t)
    saveProfile()
    render()
    return
  }
  if (key === 'act') {
    const a = S.active
    if (!a) return
    let x
    keepRest(a, () => {
      x = dgMove(a.ex, f, t)
    })
    const p = a.ex[t - 1],
      n = a.ex[t + 1],
      pb = p ? p.block || '' : null,
      nb = n ? n.block || '' : null
    if ((x.block || '') !== pb && (x.block || '') !== nb) x.block = pb ?? nb ?? ''
    saveActive(true)
    render()
    return
  }
  if (key === 'past' && UI.P) {
    dgMove(UI.P.ex, f, t)
    render()
  }
}
function dgStart(h, x, y, pid) {
  const it = h.closest('.dgi')
  if (!it) return
  const key = it.dataset.dl,
    all = [...document.querySelectorAll(`.dgi[data-dl="${key}"]`)]
  if (all.length < 2) return
  const sc = it.closest('.shb') || null,
    st = () => (sc ? sc.scrollTop : scrollY)
  if (key !== 'tpl') {
    /* 收合成一行一個動作：補上高度，手指下的那一個留在原地 */
    const y0 = it.getBoundingClientRect().top,
      bx = sc || document.querySelector('main')
    const ch = () => {
      const l = bx.lastElementChild
      return l
        ? l.getBoundingClientRect().bottom -
            bx.getBoundingClientRect().top +
            (sc ? sc.scrollTop : 0)
        : 0
    }
    const H0 = ch(),
      s0 = st(),
      setS = v => (sc || window).scrollTo({ top: v, behavior: 'instant' })
    document.body.classList.add('dg-col')
    const pad = (hh, before) => {
      const pd = document.createElement('div')
      pd.className = 'dg-pad'
      pd.style.height = hh + 'px'
      if (before) before.before(pd)
      else bx.appendChild(pd)
    }
    const up = y0 + s0 - (it.getBoundingClientRect().top + st())
    if (up > 0) pad(up, all[0])
    const lost = H0 - ch()
    if (lost > 0) pad(lost)
    setS(s0)
    const dd = it.getBoundingClientRect().top - y0
    if (dd) setS(st() + dd)
  }
  const R = all.map(e => {
    const r = e.getBoundingClientRect()
    return { e, top: r.top + st(), h: r.height }
  })
  const from = all.indexOf(it),
    me = R[from],
    gap = R[1].top - (R[0].top + R[0].h) || 10
  DG.on = {
    it,
    key,
    all,
    R,
    from,
    to: from,
    sc,
    st,
    y0: y,
    s0: st(),
    y,
    step: me.h + gap,
    pid,
    raf: 0,
  }
  all.forEach(e => e !== it && e.classList.add('dg-sib'))
  it.classList.add('dg-on')
  document.body.classList.add('dragging')
  try {
    h.setPointerCapture(pid)
  } catch (e) {}
  navigator.vibrate && navigator.vibrate(8)
  DG.on.raf = requestAnimationFrame(dgTick)
}
function dgLayout() {
  const d = DG.on
  if (!d) return
  const dy = d.y - d.y0 + d.st() - d.s0,
    me = d.R[d.from],
    c = me.top + dy + me.h / 2
  let to = d.from
  d.it.style.transform = `translateY(${dy}px)`
  d.R.forEach((r, j) => {
    if (j === d.from) return
    const m = r.top + r.h / 2
    let t = 0
    if (j > d.from && m < c) {
      t = -d.step
      to++
    } else if (j < d.from && m > c) {
      t = d.step
      to--
    }
    r.e.style.transform = t ? `translateY(${t}px)` : ''
  })
  if (to !== d.to) {
    d.to = to
    navigator.vibrate && navigator.vibrate(4)
  }
}
function dgTick() {
  const d = DG.on
  if (!d) return
  const lo = d.sc ? d.sc.getBoundingClientRect().top : 0,
    hi = d.sc ? d.sc.getBoundingClientRect().bottom : innerHeight - 90,
    ed = 64
  let v = 0
  if (d.y < lo + ed && d.y < d.y0 - 12) v = -Math.ceil((lo + ed - d.y) / 6)
  else if (d.y > hi - ed && d.y > d.y0 + 12) v = Math.ceil((d.y - (hi - ed)) / 6)
  if (v) (d.sc || window).scrollBy({ top: v, behavior: 'instant' })
  dgLayout()
  d.raf = requestAnimationFrame(dgTick)
}
function dgEnd(cancel) {
  const d = DG.on
  if (!d) return
  if (!cancel) dgLayout()
  DG.on = null
  cancelAnimationFrame(d.raf)
  document.body.classList.remove('dragging')
  DG.sup = true
  setTimeout(() => (DG.sup = false), 350)
  const mv = !cancel && d.to !== d.from,
    gap = d.step - d.R[d.from].h
  let off = 0
  if (mv) {
    if (d.to > d.from) for (let j = d.from + 1; j <= d.to; j++) off += d.R[j].h + gap
    else for (let j = d.to; j < d.from; j++) off -= d.R[j].h + gap
  }
  const fin = () => {
    document.body.classList.remove('dg-col')
    document.querySelectorAll('.dg-pad').forEach(e => e.remove())
    d.all.forEach(e => {
      e.classList.remove('dg-sib', 'dg-on', 'dg-drop')
      e.style.transform = ''
      e.style.transition = ''
    })
    if (mv) dgCommit(d.key, d.from, d.to)
  }
  if (RM()) return fin()
  d.it.style.transition =
    'transform .24s cubic-bezier(.32,.72,0,1),scale .24s cubic-bezier(.32,.72,0,1),box-shadow .24s'
  d.it.style.transform = `translateY(${off}px)`
  d.it.classList.add('dg-drop')
  setTimeout(fin, 240)
}
export function initDrag() {
  const L = []
  const on = (t, f, o) => {
    document.addEventListener(t, f, o)
    L.push([t, f, o])
  }
  on('pointerdown', ev => {
    if (ev.button > 0 || DG.on) return
    const h = ev.target.closest('[data-dh]')
    if (!h || ev.target.closest('input,select,textarea,[data-glass-host]')) return
    clearTimeout(DG.t)
    const x = ev.clientX,
      y = ev.clientY,
      pid = ev.pointerId
    DG.p = { x, y }
    DG.t = setTimeout(() => {
      DG.t = 0
      dgStart(h, x, y, pid)
    }, 420)
  })
  on('pointermove', ev => {
    if (DG.on) {
      DG.on.y = ev.clientY
      return
    }
    if (DG.t && Math.hypot(ev.clientX - DG.p.x, ev.clientY - DG.p.y) > 8) {
      clearTimeout(DG.t)
      DG.t = 0
    }
  })
  on('pointerup', () => {
    clearTimeout(DG.t)
    DG.t = 0
    dgEnd(false)
  })
  on('pointercancel', () => {
    clearTimeout(DG.t)
    DG.t = 0
    dgEnd(true)
  })
  on(
    'touchmove',
    ev => {
      if (DG.on) ev.preventDefault()
    },
    { passive: false },
  )
  on('contextmenu', ev => {
    if (DG.on || ev.target.closest('[data-dh]')) ev.preventDefault()
  })
  return () => L.forEach(([t, f, o]) => document.removeEventListener(t, f, o))
}
