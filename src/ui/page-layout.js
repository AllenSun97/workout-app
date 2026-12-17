import { route } from '../core/state.js'
const $ = s => document.querySelector(s)

/* ---------- 首頁圓環：讓「我的一星期」剛好停在分頁列上面（Allen 12/7） ---------- */
export function fitRing() {
  const ring = $('.ring'),
    wk = $('#wk'),
    nav = $('nav.tabs>div')
  if (!ring || !wk || !nav) return
  const root = document.documentElement,
    mx = Math.min(innerWidth * 0.88, 440)
  for (let k = 0; k < 3; k++) {
    const cur = ring.getBoundingClientRect().width,
      sv = $('#svh'),
      mn = $('#minibox .mini')
    const nt = Math.min(
      nav.getBoundingClientRect().top,
      mn && mn.offsetWidth ? mn.getBoundingClientRect().top : 1e9,
    )
    const navTop = sv ? sv.offsetHeight - (innerHeight - nt) : nt,
      avail = navTop - 14 - (wk.getBoundingClientRect().bottom + scrollY)
    const nx = Math.max(180, Math.min(mx, Math.floor(cur + avail / 0.845)))
    if (Math.abs(nx - cur) < 1) break
    root.style.setProperty('--rw', nx + 'px')
  }
}
export function homeScroll(r) {
  if (r !== 'log') return 0
  let e = $('#main .mo[data-mo="0"] h3'),
    y = 0
  if (!e) return 0
  while (e) {
    y += e.offsetTop
    e = e.offsetParent
  }
  const nb = $('#navbar')
  return Math.max(0, y - (nb ? nb.offsetHeight : 56) - 12)
}
export const navOn = () =>
  $('#navbar')?.classList.toggle('on', route() !== 'workout' && window.scrollY > 44)
