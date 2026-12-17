/* 數字滾動（skill「roll()／Number Stepper」）：只有變的那一位往上（或往下）滾，從左到右每位差 40ms。減少動態時直接換字 */
import { createElement, useLayoutEffect, useRef } from 'react'
import { esc } from '../../core/data.js'
import { FMS, RM, SPR } from './springs.js'

const ODU = SPR(280, 22, 100, 0).map(v => ({ translate: `0 ${v.toFixed(1)}%` })),
  flip = k => ({ translate: k.translate.replace(/ (-?)/, (m, s) => ' ' + (s ? '' : '-')) }),
  ODD = ODU.map(flip),
  ODGU = SPR(280, 22, 0, -100).map(v => ({ translate: `0 ${v.toFixed(1)}%` })),
  ODGD = ODGU.map(flip)

export function odo(el, to, dir, from) {
  if (from == null) from = el._t != null ? el._t : el.textContent
  el._t = to
  to = String(to)
  from = String(from)
  if (RM() || !el.animate || from.length !== to.length || from === to) {
    el.textContent = to
    return
  }
  let cs = el.querySelectorAll(':scope>.rc')
  if (cs.length !== to.length) {
    el.innerHTML = [...from]
      .map(ch => `<span class="rc" data-c="${esc(ch)}"><span class="d">${esc(ch)}</span></span>`)
      .join('')
    cs = el.querySelectorAll(':scope>.rc')
  }
  let k = 0
  ;[...to].forEach((ch, i) => {
    const c = cs[i],
      old = c.dataset.c
    if (old === ch) return
    c.dataset.c = ch
    if (!/\d/.test(ch) || !/\d/.test(old)) {
      c.innerHTML = `<span class="d">${esc(ch)}</span>`
      return
    }
    c.innerHTML = `<span class="d">${ch}</span><span class="d g" aria-hidden="true">${old}</span>`
    const o = { duration: FMS(ODU), easing: 'linear', delay: k++ * 40, fill: 'backwards' },
      [n, g] = c.children
    n.animate(dir < 0 ? ODD : ODU, o)
    g.animate(dir < 0 ? ODGD : ODGU, { ...o, fill: 'both' }).finished.then(
      () => g.remove(),
      () => {},
    )
  })
}
/* skill「Number Stepper」：數字改變時整組按鈕往同方向輕推 7px，再用 settle 彈回 */
export const NUDGE = d => [
  { translate: '0 0' },
  { translate: `${d * 7}px 0` },
  ...SPR(280, 22, d * 7, 0)
    .slice(1)
    .map(v => ({ translate: `${v.toFixed(2)}px 0` })),
]

/* 會滾動的數字。裡面的字由 odo 自己管，React 不碰；dir 不給時，變大往上滾、變小往下滾 */
export function Odo({ v, dir, as = 'span', ...rest }) {
  const r = useRef(null)
  useLayoutEffect(() => {
    const el = r.current,
      p = el._t
    odo(el, v, dir ?? (p != null && +v < +p ? -1 : 1))
  }, [v, dir])
  return createElement(as, { ref: r, ...rest })
}
