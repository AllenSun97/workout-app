/* 卡片和列表的動效：展開／收合、一列出現／消失、換位置（從原本 App 搬過來，時間和曲線不變）
   原本 App 是改完資料就把整頁重寫；React 版在這裡用 flush() 讓畫面立刻更新，才量得到新高度 */
import { FMS, IOS, RM, SOFT, XF, flush } from './springs.js'

const ex = (key, i) => `section.ex[data-dl="${key}"][data-di="${i}"]`
/* 還有一列正在收起來（收完才重畫，不然動畫會被切掉） */
export const busySr = () => [...document.querySelectorAll('.sr')].some(e => e._out && !e._done)
export const liveSr = (key, i) =>
  [...document.querySelectorAll(`${ex(key, i)} .sr:not(.hd)`)].filter(e => !e._out)
export const lastSr = (key, i) => {
  const l = liveSr(key, i)
  return l[l.length - 1] || null
}

/* 展開／收合：卡片高度順順地長高或縮回，內容跟著淡入；收合時舊內容留著被裁掉。keep 是前面幾個子元素不動（例如卡片標題） */
export function grow(q, keep, fn) {
  const o = document.querySelector(q),
    h0 = o ? o.offsetHeight : 0,
    old = o
      ? [...o.children]
          .slice(keep)
          .filter(c => !c.classList.contains('acg'))
          .map(e => e.cloneNode(true))
      : []
  flush(fn)
  const el = document.querySelector(q)
  if (!el || !o || RM()) return
  const h1 = el.offsetHeight
  if (Math.abs(h1 - h0) < 2) return
  const T = { duration: 420, easing: IOS }
  el.style.overflow = 'hidden'
  /* 下面被推動的區塊先各自成層：動畫中只移動位置、不用每格重畫（手機上才跑得到滿 fps） */
  const mov = []
  for (let n = el; n && n.parentElement && !n.matches('#main,.shb'); n = n.parentElement) {
    let x = n.nextElementSibling
    while (x && mov.length < 40) {
      const r = x.getBoundingClientRect()
      if (r.top > innerHeight * 1.6) break
      if (r.bottom > -100) mov.push(x)
      x = x.nextElementSibling
    }
  }
  mov.forEach(e => (e.style.willChange = 'transform'))
  const nw = [...el.children].slice(keep).filter(c => !c.classList.contains('acg'))
  nw.forEach(c =>
    c.animate(
      [
        { opacity: 0, translate: '0 -6px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 320, delay: 70, easing: 'ease-out', fill: 'backwards' },
    ),
  )
  if (h1 < h0) {
    if (!el.offsetHeight) el.style.display = 'flow-root'
    old.forEach(c => {
      c.inert = true
      c.removeAttribute('id')
      c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'))
      c.classList.add('acg')
      el.appendChild(c)
      c.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 120,
        easing: 'ease-out',
        fill: 'forwards',
      })
    })
  }
  const clean = () => {
    el.querySelectorAll(':scope>.acg').forEach(c => c.remove())
    el.style.overflow = ''
    el.style.display = ''
    mov.forEach(e => (e.style.willChange = ''))
  }
  const a = el.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { ...T, fill: 'forwards' })
  a.finished.then(() => {
    clean()
    a.cancel()
  }, clean)
}
export const accord = (key, i, fn) => grow(ex(key, i), 1, fn)
/* 好幾張卡片同時展開／收合（例如做完一個動作自動換下一個、全部展開） */
export const accordMany = (key, ids, fn) => ids.reduceRight((f, i) => () => accord(key, i, f), fn)()

/* 一列消失：先把高度收到 0 再改資料，下面的東西跟著順順地往上補 */
export function rowOut(el, fn, ms = 260) {
  if (el && el._out) return
  if (!el || RM()) {
    fn()
    return
  }
  el._out = 1
  const h = el.offsetHeight
  el.inert = true
  el.style.overflow = 'hidden'
  el.style.pointerEvents = 'none'
  const a = el.animate(
    [
      { height: h + 'px', opacity: 1 },
      {
        height: '0px',
        opacity: 0,
        marginTop: '0px',
        marginBottom: '0px',
        paddingTop: '0px',
        paddingBottom: '0px',
        borderTopWidth: '0px',
        borderBottomWidth: '0px',
      },
    ],
    { duration: ms, easing: IOS, fill: 'forwards' },
  )
  let done = 0
  const f = () => {
    if (done++) return
    flush(fn)
    /* React 可能把這個元素留給下一列用：收起來的樣子要清掉 */
    if (el.isConnected) {
      a.cancel()
      el.inert = false
      el.style.overflow = ''
      el.style.pointerEvents = ''
      el._out = 0
      el._done = 0
    }
  }
  a.finished.then(f, f)
}
/* 一列出現：從 0 長到原本高度 */
export function rowIn(el, ms = 340) {
  if (!el || RM()) return
  const cs = getComputedStyle(el),
    h = el.offsetHeight
  el.style.overflow = 'hidden'
  const a = el.animate(
    [
      {
        height: '0px',
        opacity: 0,
        marginTop: '0px',
        marginBottom: '0px',
        paddingTop: '0px',
        paddingBottom: '0px',
      },
      {
        height: h + 'px',
        opacity: 1,
        marginTop: cs.marginTop,
        marginBottom: cs.marginBottom,
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
      },
    ],
    { duration: ms, easing: IOS },
  )
  const f = () => (el.style.overflow = '')
  a.finished.then(f, f)
}

/* 改完畫面後，這幾個區塊從原本的位置滑到新位置（不要一下跳過去） */
export function flipY(sels, fn, ms = 280) {
  const y0 = sels.map(q => {
    const e = document.querySelector(q)
    return e ? e.getBoundingClientRect().top : null
  })
  flush(fn)
  if (RM()) return
  sels.forEach((q, k) => {
    const e = document.querySelector(q)
    if (!e || y0[k] == null) return
    if (e._fy) {
      e._fy.cancel()
      e._fy = null
    }
    const d = y0[k] - e.getBoundingClientRect().top
    if (Math.abs(d) < 1) return
    e._fy = e.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], SOFT(ms))
  })
}
/* 兩張卡片互換位置 */
export function flipSwap(key, i, j, fn) {
  const q = k => document.querySelector(ex(key, k)),
    a = q(i),
    b = q(j),
    ya = a && a.getBoundingClientRect().top,
    yb = b && b.getBoundingClientRect().top
  flush(fn)
  if (a == null || b == null || RM()) return
  ;[
    [q(i), yb],
    [q(j), ya],
  ].forEach(([e, y]) => {
    if (!e) return
    const d = y - e.getBoundingClientRect().top
    if (Math.abs(d) > 1) e.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], SOFT(440))
  })
}

/* 原生 <details>：高度順順地打開／收起 */
export function dTog(d) {
  if (RM()) {
    d.open = !d.open
    return
  }
  if (d._a) {
    d._a.cancel()
    d._a = null
  }
  const h0 = d.offsetHeight,
    op = d.open
  d.open = !op
  const h1 = d.offsetHeight
  d.open = true
  d.style.overflow = 'hidden'
  const a = (d._a = d.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], {
    duration: op ? 300 : 380,
    easing: IOS,
    fill: 'forwards',
  }))
  if (!op)
    [...d.children]
      .filter(e => e.tagName !== 'SUMMARY')
      .forEach(e =>
        e.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 260,
          delay: 60,
          easing: 'ease-out',
          fill: 'backwards',
        }),
      )
  a.finished.then(
    () => {
      d.open = !op
      d.style.overflow = ''
      a.cancel()
      d._a = null
    },
    () => (d.style.overflow = ''),
  )
}
/* 點 <summary> 時改用上面的動畫開關；回傳拿掉監聽的函式 */
export function watchDetails() {
  const f = ev => {
    const sm = ev.target.closest && ev.target.closest('details>summary')
    if (!sm) return
    ev.preventDefault()
    dTog(sm.parentElement)
  }
  document.addEventListener('click', f)
  return () => document.removeEventListener('click', f)
}

/* 部位頁換顯示方式：舊的人體圖疊在上面淡出（看起來是肌肉換色，不會整片變暗），卡片高度順順地變，
   下面的區塊輕輕淡入。白天分段按鈕的滑塊交給 Liquid Glass 的 GlassTabs；晚上是原本的白色塊，用 segSlide 滑過去 */
export function bodySwitch(fn) {
  const mn = document.querySelector('#main'),
    sb = mn ? [...mn.querySelectorAll('.segw .seg>button:not(.segg)')] : [],
    o = mn && mn.querySelector('.segw .seg>button.on:not(.segg)'),
    r0 = o && o.getBoundingClientRect(),
    seg = mn && mn.querySelector('.segw'),
    ob = mn && mn.querySelector('.segw+.card .bodies'),
    obr = ob && ob.getBoundingClientRect(),
    oc = ob && !RM() ? ob.cloneNode(true) : null
  /* 晚上的切換鈕：上一次還沒收掉的白色塊先拿掉（不然新的一次會量到它，變成兩個白色塊），
     兩顆按鈕暫時不要 CSS 漸變，字色交給下面的動畫（原本 App 每次重畫都是新按鈕，本來就沒有漸變） */
  if (mn) dropSegGhosts(mn)
  sb.forEach(b => (b.style.transition = 'none'))
  grow('#main .segw+.card', 99, fn)
  if (oc) {
    const m = mn.getBoundingClientRect()
    oc.inert = true
    oc.setAttribute('aria-hidden', 'true')
    oc.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'))
    Object.assign(oc.style, {
      position: 'absolute',
      left: obr.left - m.left + 'px',
      top: obr.top - m.top + 'px',
      width: obr.width + 'px',
      height: obr.height + 'px',
      margin: 0,
      pointerEvents: 'none',
      zIndex: 2,
    })
    mn.appendChild(oc)
    const fa = oc.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 320,
        easing: XF,
        fill: 'forwards',
      }),
      rm = () => oc.remove()
    fa.finished.then(rm, rm)
  }
  if (r0 && !RM()) segSlide(o, r0)
  requestAnimationFrame(() => sb.forEach(b => (b.style.transition = '')))
  if (!seg || RM()) return
  for (let e = seg.nextElementSibling; e; e = e.nextElementSibling)
    if (!e.matches('.card') || e !== seg.nextElementSibling)
      e.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' })
}

/* 原本 App 的「分段按鈕：底色滑過去」（晚上的部位切換鈕用，數值不變）：
   白色塊從舊的那格滑到新的那格，前緣先到、後緣慢半拍，滑過去時會拉長；字色在 30% 後才換 */
const LEAD = [640, 38],
  TRAIL = [150, 16]
function edges(d0, d1, right) {
  const kl = right ? TRAIL : LEAD,
    kr = right ? LEAD : TRAIL
  let L = d0,
    R = d1,
    vl = 0,
    vr = 0
  const f = [[L, R]]
  for (let n = 0; n < 300; n++) {
    for (let t = 0; t < 2; t++) {
      vl += (-kl[0] * L - kl[1] * vl) / 120
      L += vl / 120
      vr += (-kr[0] * R - kr[1] * vr) / 120
      R += vr / 120
    }
    f.push([L, R])
    if (n > 6 && Math.abs(vl) + Math.abs(vr) < 0.02 && Math.abs(L) + Math.abs(R) < 0.05) break
  }
  f[f.length - 1] = [0, 0]
  return f
}
function dropSegGhosts(mn) {
  mn.querySelectorAll('.segw .seg>.segg').forEach(g => {
    g.getAnimations().forEach(a => a.cancel())
    g.remove()
  })
  mn.querySelectorAll('.segw .seg>button.segmv').forEach(b => b.classList.remove('segmv'))
}
function segSlide(o, r0) {
  const s = document.querySelector('#main .segw .seg'),
    n = s && s.querySelector(':scope>button.on:not(.segg)')
  if (!n) return
  /* 手指還按著時按鈕會縮小（:active），量位置時先不算縮小，量的是它真正的大小 */
  n.style.transform = 'none'
  const r1 = n.getBoundingClientRect(),
    sr = s.getBoundingClientRect()
  n.style.transform = ''
  if (Math.abs(r1.left - r0.left) < 1) return
  const g = document.createElement('button')
  g.className = 'on segg'
  g.tabIndex = -1
  g.setAttribute('aria-hidden', 'true')
  Object.assign(g.style, {
    left: r1.left - sr.left - s.clientLeft + 'px',
    top: r1.top - sr.top - s.clientTop + 'px',
    width: r1.width + 'px',
    height: r1.height + 'px',
  })
  s.prepend(g)
  n.classList.add('segmv')
  const old = o.isConnected && o !== n ? o : [...s.children].find(b => b !== n && b !== g),
    on = getComputedStyle(n).color,
    off = getComputedStyle(old).color
  if (on !== off) {
    n.animate([{ color: off }, { color: off, offset: 0.3 }, { color: on }], {
      duration: 380,
      easing: XF,
    })
    ;[...s.querySelectorAll(':scope>button:not(.on):not(.segg)')].forEach(b => {
      if (Math.abs(b.getBoundingClientRect().left - r0.left) < 2)
        b.animate([{ color: on }, { color: on, offset: 0.3 }, { color: off }], {
          duration: 380,
          easing: XF,
        })
    })
  }
  /* 位置和寬度都用同一種（translateX＋scaleX），碰到底槽內緣就停住，不會衝出去 */
  const cs = getComputedStyle(s),
    lo = sr.left + s.clientLeft + (parseFloat(cs.paddingLeft) || 0) - r1.left,
    hi = sr.left + s.clientLeft + s.clientWidth - (parseFloat(cs.paddingRight) || 0) - r1.right,
    E = edges(r0.left - r1.left, r0.right - r1.right, r1.left > r0.left).map(([L, R]) => [
      Math.max(L, Math.min(0, lo)),
      Math.min(R, Math.max(0, hi)),
    ]),
    a = g.animate(
      E.map(([L, R]) => ({
        transform: `translateX(${L.toFixed(1)}px) scaleX(${((r1.width + R - L) / r1.width).toFixed(4)})`,
      })),
      { duration: FMS(E), easing: 'linear' },
    ),
    f = () => {
      g.remove()
      if (!s.querySelector(':scope>.segg')) n.classList.remove('segmv')
    }
  a.finished.then(f, f)
}
