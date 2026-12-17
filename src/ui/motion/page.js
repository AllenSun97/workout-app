/* 換頁過場（從原本 App 搬過來）：
   分頁之間原地淡入淡出（舊頁快照先退、新頁接著浮現）；
   進出訓練頁是整頁從右邊推進來，舊頁往左退 30% 並變暗，返回時反過來。
   pageOut 在畫面改掉之前拍下舊頁，pageIn 在新頁畫好後接著播動畫 */
import { ST, UI } from '../../core/state.js'
import { RM } from './springs.js'
const $ = s => document.querySelector(s)
const ORD = { train: 0, log: 1, plans: 2, recovery: 3, coach: 4, workout: 5 }

/* 畫面上現在是哪一頁；還沒播的過場 */
let shown = null,
  pend = null

/* 換頁前：拍下舊頁（含標題列，推進訓練頁時連分頁列和迷你列），放在原地等動畫 */
export function pageOut(to) {
  const from = shown,
    main = $('#main')
  if (!from || from === to || !main || (pend && pend.to === to)) return
  pend = null
  document.querySelectorAll('.pgx,.pgf,.pgbg,.pgdim').forEach(g => g.remove())
  const kind =
    to === 'workout' ? 'push' : from === 'workout' ? 'pop' : ORD[to] > ORD[from] ? 'fwd' : 'back'
  pend = { to, kind, fl: null }
  // mid-transition (page still faded) or reduced motion: no snapshot, or it would flash a full-opacity copy
  if (RM() || /\bp-/.test(main.className)) return
  const b = main.getBoundingClientRect(),
    g = main.cloneNode(true)
  const vals = [...main.querySelectorAll('input')].map(i => i.value)
  g.querySelectorAll('input').forEach((i, k) => i.setAttribute('value', vals[k]))
  g.removeAttribute('id')
  g.className = 'app pgx g-' + kind
  g.setAttribute('aria-hidden', 'true')
  g.inert = true
  g.querySelectorAll('[id]').forEach(e => {
    if (!e.closest('svg')) e.removeAttribute('id')
  })
  g.style.cssText = `top:${b.top}px;left:${b.left}px;width:${b.width}px`
  /* 12/9 不透明導覽列淡出時，舊頁快照上緣（上一個月）不能透出來 */
  if (from === 'log' && $('#navbar').classList.contains('on')) {
    const nh = $('#navbar').offsetHeight
    g.style.clipPath = `inset(${-b.top + nh}px 0 0 0)`
  }
  /* 黏在頂端的計時列，快照裡也要留在畫面上 */
  const wh = g.querySelector('.wh')
  if (wh && b.top < 0) wh.style.cssText += `;position:relative;top:${-b.top}px`
  const fl = [g],
    shc = !ST.length && $('#sheets .scrim')
  {
    /* 12/9 標題列跟著舊頁一起走 */
    const nv = $('#navbar')
    if (nv && nv.classList.contains('on') && getComputedStyle(nv).display !== 'none') {
      const c = nv.cloneNode(true)
      c.removeAttribute('id')
      c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'))
      c.querySelectorAll('[data-act],[data-go]').forEach(e => {
        e.removeAttribute('data-act')
        e.removeAttribute('data-go')
      })
      c.classList.add('pgnv')
      c.inert = true
      c.setAttribute('aria-hidden', 'true')
      if (kind === 'fwd' || kind === 'back')
        c.style.animation = 'xout .12s cubic-bezier(.4,0,1,1) both'
      fl.push(c)
    }
  }
  if (kind === 'push')
    for (const el of [$('nav.tabs'), $('#minibox .mini')]) {
      if (!el) continue
      const c = el.cloneNode(true)
      c.removeAttribute('data-go')
      c.querySelectorAll('[data-go]').forEach(e => e.removeAttribute('data-go'))
      c.classList.add('pgf')
      c.setAttribute('aria-hidden', 'true')
      c.inert = true
      fl.push(c)
    }
  /* 開著表單時換頁：表單跟著舊頁一起走，不另外往下收 */
  let shTop = 0
  if (shc) {
    const c = shc.cloneNode(true),
      ob = shc.querySelector('.shb')
    c.querySelectorAll('[id]').forEach(e => {
      if (!e.closest('svg')) e.removeAttribute('id')
    })
    shTop = ob ? ob.scrollTop : 0
    c.classList.add('keep', 'pgf')
    c.removeAttribute('data-act')
    c.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'))
    c.inert = true
    c.setAttribute('aria-hidden', 'true')
    c.style.animation = 'xout .12s cubic-bezier(.4,0,1,1) both'
    c._sh = 1
    fl.push(c)
    UI.shSkip = true
  }
  const shFix = () => {
    const c = fl.find(c => c._sh),
      sb = c && c.querySelector('.shb')
    if (sb) sb.scrollTop = shTop
  }
  if (kind === 'push' || kind === 'pop') {
    fl.forEach(c => {
      c.style.zIndex = kind === 'push' ? '0' : '3'
      c.style.animation = 'none'
      document.body.appendChild(c)
    })
    shFix()
    pend.fl = fl
    return
  }
  for (const c of fl) {
    document.body.appendChild(c)
    c.addEventListener('animationend', e => {
      if (e.target === c) c.remove()
    })
    setTimeout(() => c.remove(), 500)
  }
  shFix()
}

/* iOS 推入／返回：新頁連同背景一起從右邊進來，舊頁往左退 30%、蓋一層淡淡的暗；返回時反過來 */
function pageAnim(kind, fl, main) {
  const D = innerWidth,
    T = { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' },
    push = kind === 'push'
  const bg = document.createElement('div'),
    dim = document.createElement('div')
  bg.className = 'pgbg'
  dim.className = 'pgdim'
  bg.style.backgroundColor = getComputedStyle(document.body).backgroundColor
  bg.style.backgroundImage = getComputedStyle(document.body, '::before').backgroundImage
  const bars = [$('nav.tabs'), $('#minibox .mini'), $('#restbox .restbar'), $('#navbar.on')].filter(
      e => e && getComputedStyle(e).display !== 'none',
    ),
    an = []
  const TF = { ...T, fill: 'forwards' },
    mv = (e, x0, x1, keep) =>
      an.push(e.animate([{ translate: x0 + 'px 0' }, { translate: x1 + 'px 0' }], keep ? TF : T))
  if (push) {
    /* 下層：舊頁快照（含舊的分頁列）→ 變暗層 → 新頁背景；最上面是新頁 */
    dim.style.zIndex = bg.style.zIndex = '0'
    fl[fl.length - 1].after(dim, bg)
    fl.forEach(c => mv(c, 0, -0.3 * D, 1))
    an.push(dim.animate([{ opacity: 0 }, { opacity: 0.1 }], TF))
    mv(bg, D, 0, 1)
    mv(main, D, 0)
    bars.forEach(e => {
      e.style.zIndex = e.id === 'navbar' ? '2' : '1'
      mv(e, D, 0)
    })
  } else {
    /* 新頁在下面從左邊 -30% 回來；舊頁快照連同背景往右滑出 */
    dim.style.zIndex = '2'
    bg.style.zIndex = '3'
    fl[0].before(dim, bg)
    an.push(dim.animate([{ opacity: 0.1 }, { opacity: 0 }], TF))
    mv(main, -0.3 * D, 0)
    bars.forEach(e => {
      e.style.zIndex = e.id === 'navbar' ? '2' : '1'
      mv(e, -0.3 * D, 0)
    })
    mv(bg, 0, D, 1)
    fl.forEach(c => mv(c, 0, D, 1))
  }
  let ok = 0
  const done = () => {
    if (ok++) return
    fl.forEach(e => e.remove())
    bg.remove()
    dim.remove()
    bars.forEach(e => (e.style.zIndex = ''))
  }
  Promise.all(an.map(x => x.finished.catch(() => {}))).then(done)
  setTimeout(done, 1000)
}

/* 新頁畫好後（還沒顯示到螢幕前）：播淡入或推入動畫、標題列淡入 */
export function pageIn(r) {
  const from = shown
  shown = r
  const p = pend && pend.to === r ? pend : null
  pend = null
  if (!from || from === r || !p) return
  const main = $('#main')
  let kind = p.kind,
    pk = null
  if ((kind === 'push' || kind === 'pop') && p.fl) {
    pk = kind
    kind = null
  }
  if (kind) {
    main.classList.remove('p-fwd', 'p-back', 'p-push', 'p-pop')
    void main.offsetWidth
    main.classList.add('p-' + kind)
    if (kind === 'pop') {
      const x = $('nav.tabs')
      if (x) {
        x.classList.remove('p-in')
        void x.offsetWidth
        x.classList.add('p-in')
        setTimeout(() => x.classList.remove('p-in'), 500)
      }
    }
    main.addEventListener('animationend', function f(e) {
      if (e.target !== main) return
      main.classList.remove('p-' + kind)
      main.removeEventListener('animationend', f)
    })
  }
  const nv = $('#navbar')
  if (nv && !RM()) {
    nv.classList.add('nvx')
    nv.getAnimations().forEach(a => a.cancel())
    if (kind && nv.classList.contains('on')) {
      const fo = [{ opacity: 0 }, { opacity: 1 }],
        fx = { duration: 260, delay: 120, easing: 'cubic-bezier(.2,0,0,1)', fill: 'backwards' }
      if (document.body.classList.contains('rlog'))
        nv.querySelectorAll('#navt,#navb').forEach(e => {
          e.getAnimations().forEach(a => a.cancel())
          e.animate(fo, fx)
        })
      else nv.animate(fo, fx)
    }
    clearTimeout(nv._t)
    nv._t = setTimeout(() => nv.classList.remove('nvx'), 450)
  }
  if (pk) pageAnim(pk, p.fl, main)
}
