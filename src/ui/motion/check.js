/* 打勾的動效：顏色過渡、彈一下、勾勾一筆畫出、完成時的光環；新紀錄獎盃的粒子（從原本 App 搬過來） */
import { EXPO, FMS, RM, SPR, XF } from './springs.js'

const CKS = SPR(520, 16, 0.55, 1).map(v => ({ transform: `scale(${v.toFixed(4)})` }))
const ckEl = (i, j) => document.querySelector(`#main .ck[data-e="${i}"][data-s="${j}"]`)
const ckIn = b => [...b.closest('.sr').querySelectorAll('input')]

/* skill「Checkbox List」：打勾時把勾勾一筆畫出來（stroke-dashoffset 從滿到 0） */
export function drawCk(svg, ms = 480) {
  if (svg && svg.animate && !RM())
    svg.animate(
      [
        { strokeDasharray: '20', strokeDashoffset: '20' },
        { strokeDasharray: '20', strokeDashoffset: '0' },
      ],
      { duration: ms, easing: XF },
    )
}
/* 改之前先記下按鈕和輸入框的顏色，改完從舊顏色過渡到新顏色 */
export function ckWas(i, j) {
  const b = ckEl(i, j)
  if (!b) return null
  const c = getComputedStyle(b)
  return {
    bg: c.backgroundColor,
    c: c.color,
    ins: ckIn(b).map(e => getComputedStyle(e).backgroundColor),
  }
}
export function ckFx(i, j, o) {
  const b = ckEl(i, j)
  if (!b || !o || !b.animate) return
  const c = getComputedStyle(b)
  b.animate(
    [
      { backgroundColor: o.bg, color: o.c },
      { backgroundColor: c.backgroundColor, color: c.color },
    ],
    { duration: 200, easing: XF },
  )
  ckIn(b).forEach((e, k) => {
    const n = getComputedStyle(e).backgroundColor
    if (o.ins[k] && o.ins[k] !== n)
      e.animate([{ backgroundColor: o.ins[k] }, { backgroundColor: n }], {
        duration: 200,
        easing: XF,
      })
  })
  if (RM()) return
  b.animate(CKS, { duration: FMS(CKS), easing: 'linear' })
  if (!b.closest('.sr.d')) return
  drawCk(b.querySelector('svg'))
  /* 完成瞬間：一圈光環往外擴散＋整列淡淡閃一下綠，讓人一眼看到「這組做完了」 */
  const r = document.createElement('i')
  r.className = 'ckr'
  r.setAttribute('aria-hidden', 'true')
  b.appendChild(r)
  r.animate(
    [
      { scale: 0.7, opacity: 0.75 },
      { scale: 2.6, opacity: 0 },
    ],
    { duration: 560, easing: EXPO, fill: 'both' },
  ).finished.then(
    () => r.remove(),
    () => r.remove(),
  )
  b.closest('.sr').animate(
    [
      { boxShadow: 'inset 0 0 0 100px rgb(34 179 122/.22)' },
      { boxShadow: 'inset 0 0 0 100px rgb(34 179 122/0)' },
    ],
    { duration: 700, easing: 'ease-out' },
  )
}

/* skill「Like Burst」：圖示先縮到 .8，再用 pop 彈簧衝到約 1.25 落回 1；同時 7 顆小點沿放射方向減速飛出、縮小消失 */
const BURST = [1, 0.85, 0.65, ...SPR(520, 16, 0.65, 1, 14).slice(1)].map(v => ({
  scale: v.toFixed(3),
}))
export function burst(host, icon) {
  if (!icon || !icon.animate || RM()) return
  icon.animate(BURST, { duration: FMS(BURST), easing: 'linear' })
  const hb = host.getBoundingClientRect(),
    ib = icon.getBoundingClientRect(),
    cx = ib.left - hb.left + ib.width / 2,
    cy = ib.top - hb.top + ib.height / 2,
    col = getComputedStyle(icon).color
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('i'),
      t = (i / 7) * Math.PI * 2 - Math.PI / 2,
      r = 28
    p.className = 'bst'
    p.setAttribute('aria-hidden', 'true')
    Object.assign(p.style, { left: cx + 'px', top: cy + 'px', background: col })
    host.appendChild(p)
    /* 12/15 Allen：粒子一出來就淡掉。先用減速飛到位（透明度維持），再縮小淡出，整段約 0.9 秒 */
    const X = `${(Math.cos(t) * r).toFixed(1)}px ${(Math.sin(t) * r).toFixed(1)}px`,
      X2 = `${(Math.cos(t) * r * 1.25).toFixed(1)}px ${(Math.sin(t) * r * 1.25).toFixed(1)}px`
    p.animate(
      [
        { translate: '0 0', scale: 1, opacity: 1, easing: EXPO },
        { offset: 0.5, translate: X, scale: 1, opacity: 1, easing: 'ease-in' },
        { translate: X2, scale: 0, opacity: 0 },
      ],
      { duration: 900, easing: 'linear', delay: 60, fill: 'both' },
    ).finished.then(
      () => p.remove(),
      () => p.remove(),
    )
  }
}
