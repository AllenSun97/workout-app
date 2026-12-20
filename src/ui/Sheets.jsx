/* ---------- 表單（一層一層疊上去；詳細頁從右邊推進來） ----------
   換層時把舊的那層留在畫面上當殘影（.shg）做動畫，跟原本 App 一樣：
   往下一層走時它墊在下面，往回走時它在上面滑走。React 拿掉舊的那層時，
   ref 的清除函式會先拿到它（還在畫面上），畫完後再把它放回來當殘影。 */
import { useLayoutEffect, useRef } from 'react'
import { ST, UI } from '../core/state.js'
import { RM } from '../core/lib.js'
import { Ic } from './bits.jsx'
const $ = s => document.querySelector(s)
let gone = null
const keepGone = el => () => {
  const b = el.querySelector('.shb')
  gone = {
    el,
    k: el.parentElement && el.parentElement.classList.contains('pg') ? 'pg' : 'sh',
    st: b ? b.scrollTop : 0,
    bg: el.parentElement ? getComputedStyle(el.parentElement).backgroundColor : '',
  }
}
function ghost(g, above) {
  const box = $('#sheets'),
    sc = document.createElement('div')
  sc.className = 'scrim shg' + (g.k === 'pg' ? ' pg' : '')
  sc.inert = true
  sc.setAttribute('aria-hidden', 'true')
  sc.style.animation = 'none'
  g.el.style.animation = 'none'
  g.el.querySelectorAll('[id]').forEach(e => {
    if (!e.closest('svg')) e.removeAttribute('id')
  })
  g.el.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'))
  sc.appendChild(g.el)
  box.parentNode.insertBefore(sc, above ? box.nextSibling : box)
  const b = g.el.querySelector('.shb')
  if (b) b.scrollTop = g.st
  return sc
}
function sheetMotion(n, n0, k, k0, rep) {
  document.querySelectorAll('.shg').forEach(g => g.remove())
  const g = gone
  gone = null
  if (RM()) return
  /* 整疊換新（rep）時就算層數變少（例如「編輯紀錄」存檔後換成紀錄頁），也只當成推進新的一層：
     同一個殘影不能同時放進兩個地方，不然第二次會把它從第一個搬走，動畫拿不到它整個 app 就當掉（12/20） */
  const gU = g && (n > n0 || rep) && n0 ? ghost(g, false) : null,
    gO = g && n < n0 && !rep ? ghost(g, true) : null
  const D = innerWidth,
    T = { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' },
    ns = $('#sheets .scrim'),
    nsh = ns && ns.querySelector('.sheet')
  const clear = 'rgba(0,0,0,0)',
    bgOf = e => getComputedStyle(e).backgroundColor
  const base = () =>
    D <= 700
      ? [$('#main'), $('nav.tabs'), $('#minibox .mini'), $('#restbox .restbar')].filter(Boolean)
      : []
  const mv = (e, x0, x1, t = T) =>
      e.animate([{ translate: x0 + 'px 0' }, { translate: x1 + 'px 0' }], t),
    TF = { ...T, fill: 'forwards' }
  if ((n > n0 || rep) && k === 'pg' && nsh) {
    /* 推進詳細頁 */
    mv(nsh, D, 0)
    ns.animate([{ backgroundColor: clear }, { backgroundColor: bgOf(ns) }], T)
    if (n0) {
      if (gU) mv(gU.querySelector('.sheet'), 0, -0.3 * D, TF)
    } else for (const e of base()) mv(e, 0, -0.3 * D)
  } else if (gO) {
    const gs = gO.querySelector('.sheet'),
      a = []
    if (k0 === 'pg') {
      /* 返回：這頁往右滑走，下一層從 -30% 回來 */
      a.push(
        mv(gs, 0, D, TF),
        gO.animate([{ backgroundColor: g.bg }, { backgroundColor: clear }], TF),
      )
      for (const e of n ? (nsh ? [nsh] : []) : base()) mv(e, -0.3 * D, 0)
    } else {
      /* 關掉表單：往下收 */
      const t = { duration: 340, easing: 'cubic-bezier(.4,0,.9,.55)', fill: 'forwards' }
      a.push(
        gs.animate([{ translate: '0 0' }, { translate: '0 100%' }], t),
        gO.animate([{ backgroundColor: g.bg }, { backgroundColor: clear }], t),
      )
    }
    Promise.all(a.map(x => x.finished.catch(() => {}))).then(() => gO.remove())
    setTimeout(() => gO.remove(), 900)
  }
}
export function Sheets() {
  const n = ST.length,
    top = n ? ST[n - 1]() : null,
    k = top && top.page ? 'pg' : 'sh'
  const shb = useRef(null),
    scr = useRef([]),
    last = useRef(0),
    lastK = useRef(null),
    back = useRef(''),
    reps = useRef(0)
  /* 整疊換新（replaceSheet）也算推進新的一層：換一個 key 讓它重新掛上 */
  if (UI.shRep && n && last.current && !UI.shRepSeen) {
    reps.current++
    UI.shRepSeen = true
  }
  /* 往回走到下面那層時，它已經在畫面上了，不要再從下面升上來一次（舊版的 .keep） */
  const key = n + k + reps.current
  if (n < last.current) back.current = key
  else if (n > last.current) back.current = ''
  useLayoutEffect(() => {
    const n0 = last.current,
      k0 = lastK.current,
      rep = !!(UI.shRep && n && n0)
    UI.shRep = false
    UI.shRepSeen = false
    last.current = n
    lastK.current = top ? k : null
    if (n > n0 || rep) UI.shAt = performance.now()
    document.body.style.overflow = n ? 'hidden' : ''
    const b = shb.current
    if (n !== n0 && b) b.scrollTop = n < n0 ? scr.current[n - 1] || 0 : 0
    /* 開著表單時換頁：表單已經跟著舊頁的快照一起走了（換頁過場），這裡不再往下收 */
    const skip = UI.shSkip
    UI.shSkip = false
    /* 動畫出錯不能讓整個 app 當掉：最多就是這次沒有動畫 */
    if ((n !== n0 || rep) && !skip) {
      try {
        sheetMotion(n, n0, k, k0, rep)
      } catch (e) {
        console.error(e)
        document.querySelectorAll('.shg').forEach(g => g.remove())
      }
    } else gone = null
  })
  if (!top) return <div id="sheets" />
  const remember = e => {
    scr.current[n - 1] = e.currentTarget.scrollTop
  }
  return (
    <div id="sheets">
      <div
        className={'scrim' + (k === 'pg' ? ' pg' : '') + (back.current === key ? ' keep' : '')}
        data-act="scrim"
      >
        <div
          className="sheet"
          role="dialog"
          aria-modal="true"
          aria-label={top.title}
          key={key}
          ref={keepGone}
        >
          <div className="shh">
            {top.left ||
              (k === 'pg' ? (
                <button className="ib" data-act="close" aria-label="返回">
                  <Ic n="back" />
                </button>
              ) : (
                <button className="ib" data-act="close" aria-label="關閉">
                  <Ic n="x" />
                </button>
              ))}
            <h3>{top.title}</h3>
            {top.right || <span style={{ width: 46 }} />}
          </div>
          <div className="shb" ref={shb} onScroll={remember}>
            {top.body}
          </div>
          {top.foot ? <div className="shf">{top.foot}</div> : null}
        </div>
      </div>
    </div>
  )
}
