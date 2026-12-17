/* 整個 App 的外框：標題列、頁面、分頁列、迷你播放器、休息計時條、表單、對話框、提示 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { GlassToaster, GlassToast, toast as gToast } from '@/components/liquid-glass/glass-toast'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  createAlertDialogController,
} from '@/components/liquid-glass/glass-dialog'
import {
  S,
  ST,
  UI,
  closeSheet,
  flushAfter,
  getVersion,
  host,
  render,
  route,
  subscribe,
} from '../core/state.js'
import { A, onRing } from '../core/actions.js'
import { coachAsk } from '../core/coach.js'
import { curEx } from '../core/analysis.js'
import { RM, bestSet, exById, fmtSet, lastOf, mmss } from '../core/lib.js'
import { saveActive } from '../core/storage.js'
import { Ic, Thumb } from './bits.jsx'
import { DG, initDrag } from './drag.js'
import { useNow } from './hooks.js'
import { wheelPick } from './wheel.js'
import Train, { TrainBtns } from '../views/Train.jsx'
import Log, { LogBtns } from '../views/Log.jsx'
import Plans, { PlansBtns } from '../views/Plans.jsx'
import Body from '../views/Body.jsx'
import Coach, { CoachBtns } from '../views/Coach.jsx'
import Workout from '../views/Workout.jsx'

const VIEWS = {
  train: Train,
  log: Log,
  plans: Plans,
  recovery: Body,
  coach: Coach,
  workout: Workout,
}
const BTNS = { train: TrainBtns, log: LogBtns, plans: PlansBtns, coach: CoachBtns }
const NT = { train: 'Workout', log: '紀錄', plans: '範本', recovery: '部位', coach: '教練' }
const TABS = [
  ['train', 'db', '訓練'],
  ['log', 'cal', '紀錄'],
  ['plans', 'list', '範本'],
  ['recovery', 'body', '部位'],
  ['coach', 'chat', '教練'],
]
const $ = s => document.querySelector(s)

/* ---------- 聲音：休息時間到了嗶兩聲＋震動 ---------- */
let AC = null
function beep() {
  try {
    navigator.vibrate && navigator.vibrate([200, 100, 200])
  } catch (e) {}
  if (!AC) return
  try {
    ;[0, 0.25].forEach(d => {
      const o = AC.createOscillator(),
        g = AC.createGain()
      o.frequency.value = 880
      o.connect(g)
      g.connect(AC.destination)
      const t = AC.currentTime + d
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
      o.start(t)
      o.stop(t + 0.2)
    })
  } catch (e) {}
}

/* ---------- 首頁圓環：讓「我的一星期」剛好停在分頁列上面（Allen 12/7） ---------- */
function fitRing() {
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
function homeScroll(r) {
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
const navOn = () =>
  $('#navbar')?.classList.toggle('on', route() !== 'workout' && window.scrollY > 44)

/* ---------- 迷你播放器（訓練中、在別的頁面時） ---------- */
function Mini() {
  const now = useNow(),
    a = S.active,
    i = curEx(a),
    x = a.ex[i],
    e = x ? exById(x.id) : null,
    prev = x && lastOf(x.id),
    r = a.rest
  const el = r ? (now - r.at) / 1000 : (now - a.start) / 1000
  return (
    <button className="mini" data-go="workout">
      {e ? (
        <Thumb e={e} />
      ) : (
        <div className="thumb">
          <Ic n="db" />
        </div>
      )}
      <div className="t">
        <b>{e ? e.n : a.name}</b>
        <span>{prev ? '上次：' + fmtSet(bestSet(prev.sets), e) : r ? '休息中' : '訓練中'}</span>
      </div>
      <span className="cw">
        <small>{r ? '休息' : '已進行'}</small>
        <span className={'c ' + (r && el > r.target ? 'over' : '')}>{mmss(el)}</span>
      </span>
    </button>
  )
}
/* ---------- 休息計時條（進度條交給瀏覽器跑，不靠每秒重畫） ---------- */
function RestBar({ r }) {
  const now = useNow(),
    el = (now - r.at) / 1000,
    over = el > r.target,
    bar = useRef(null)
  useLayoutEffect(() => {
    const b = bar.current
    if (!b) return
    b.getAnimations().forEach(x => x.cancel())
    const e0 = (Date.now() - r.at) / 1000,
      p = Math.max(0, Math.min(1, e0 / r.target)),
      tx = v => `translateX(${(v - 1) * 100}%)`
    b.style.transform = tx(p)
    if (p < 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches)
      b.animate([{ transform: tx(p) }, { transform: tx(1) }], {
        duration: (r.target - e0) * 1000,
        easing: 'linear',
        fill: 'forwards',
      })
  }, [r, r.at, r.target])
  return (
    <div className="restbar" role="timer">
      <div className="r1">
        <b className={over ? 'over' : undefined}>{mmss(el)}</b>
        <span className="tg tt">/ {mmss(r.target)}</span>
      </div>
      <div className="pb">
        <i ref={bar} className={over ? 'over' : undefined} />
      </div>
    </div>
  )
}

/* ---------- 分頁列：Liquid Glass 鏡片在分頁之間滑動 ---------- */
function Tabs({ r }) {
  const cur = r === 'workout' ? null : r
  return (
    <nav className="tabs" aria-label="主選單">
      <div role="tablist" data-glass-host="" className="relative isolate">
        <GlassLens value={cur} />
        {TABS.map(([k, n, t]) => (
          <a
            key={k}
            href={'#' + k}
            data-tab={k}
            role="tab"
            aria-selected={k === cur}
            aria-current={k === cur ? 'page' : undefined}
            className={k === cur ? 'on' : undefined}
          >
            {k === cur ? (
              <span
                aria-hidden="true"
                data-glass-highlight=""
                className="tabhl absolute inset-0 [[data-glass-moving]_&]:opacity-0"
              />
            ) : null}
            <span className="ic" aria-hidden="true">
              <Ic n={n + '-o'} c="i o" />
              <Ic n={n + '-f'} c="i f" />
            </span>
            {t}
          </a>
        ))}
      </div>
    </nav>
  )
}

/* ---------- 表單（一層一層疊上去；詳細頁從右邊推進來） ----------
   換層時把舊的那層留在畫面上當殘影（.shg）做動畫，跟原本 App 一樣：
   往下一層走時它墊在下面，往回走時它在上面滑走。React 拿掉舊的那層時，
   ref 的清除函式會先拿到它（還在畫面上），畫完後再把它放回來當殘影。 */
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
  const gU = g && (n > n0 || rep) && n0 ? ghost(g, false) : null,
    gO = g && n < n0 ? ghost(g, true) : null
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
function Sheets() {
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
    if (n !== n0 || rep) sheetMotion(n, n0, k, k0, rep)
    else gone = null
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

/* ---------- 確認對話框：GlassDialog 的 alert ---------- */
function Ask() {
  const [ctl] = useState(() => createAlertDialogController()),
    [q, setQ] = useState(null)
  useEffect(() => {
    host.ask = async (title, text, btns) => {
      setQ({ title, text, btns })
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      const res = await ctl.open(),
        v = res && res.returnValue
      return v != null && v !== '' && !isNaN(+v) ? +v : -1
    }
  }, [ctl])
  return (
    <GlassDialog alert controller={ctl}>
      <GlassDialogContent>
        <GlassDialogTitle>{q ? q.title : ''}</GlassDialogTitle>
        {q && q.text ? (
          <GlassDialogDescription>
            <span dangerouslySetInnerHTML={{ __html: q.text }} />
          </GlassDialogDescription>
        ) : null}
        <GlassDialogFooter>
          {q
            ? q.btns
                .map((b, i) => [b, i])
                .reverse()
                .map(([b, i]) => (
                  <GlassDialogClose
                    key={i}
                    value={String(i)}
                    variant={b[1] === 'danger' ? 'destructive' : 'quiet'}
                    className={b[1] === 'dark' ? 'dark' : ''}
                  >
                    {b[0]}
                  </GlassDialogClose>
                ))
            : null}
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

export default function App() {
  useSyncExternalStore(subscribe, getVersion)
  const r = route(),
    View = VIEWS[r],
    Btns = BTNS[r]
  const prev = useRef(''),
    scr = useRef({})

  /* 每次畫完：跑排隊的工作、身體上的 class、標題列 */
  useLayoutEffect(() => {
    document.body.classList.toggle('wo', r === 'workout')
    document.body.classList.toggle('rlog', r === 'log')
    document.body.classList.toggle('hasmini', !!(S.active && r !== 'workout'))
    flushAfter()
    navOn()
  })
  /* 換頁：回到上次的捲動位置（紀錄頁停在當月） */
  useLayoutEffect(() => {
    const from = prev.current
    if (from && from !== r) scr.current[from] = scr.current.cur ?? 0
    if (r === 'workout' && from && from !== 'workout') UI.wfrom = from
    if (from === 'workout' && !S.active) delete scr.current.workout
    fitRing()
    window.scrollTo(0, r in scr.current ? scr.current[r] : homeScroll(r))
    prev.current = r
    navOn()
    requestAnimationFrame(fitRing)
  }, [r])

  useEffect(() => {
    host.toast = (t, ms, icon) => {
      gToast.dismiss?.()
      gToast(t, { duration: ms || 2200, data: { icon } })
    }
    host.dismissToasts = () => gToast.dismiss?.()
    host.wheelPick = wheelPick
    const L = []
    const on = (tg, t, f, o) => {
      tg.addEventListener(t, f, o)
      L.push([tg, t, f, o])
    }
    /* 按鈕都用 data-act／data-go，跟原本 App 一樣由這裡分派 */
    on(
      document,
      'click',
      ev => {
        if (DG.sup) {
          DG.sup = false
          ev.stopPropagation()
          ev.preventDefault()
        }
      },
      true,
    )
    on(document, 'click', ev => {
      const b = ev.target.closest('[data-act],[data-go]')
      if (!b || b.closest('#modal')) return
      if (b.classList.contains('slide') && !onRing(b, ev)) return
      if (b.dataset.go) {
        if (b.dataset.bm) UI.bm = b.dataset.bm
        location.hash = b.dataset.go
        return
      }
      const f = A[b.dataset.act]
      if (f) {
        UI.anc = b
        UI.kbd = ev.detail === 0
        f(b.dataset, b, ev)
      }
    })
    on(document, 'keydown', ev => {
      if (ev.key === 'Escape') {
        if ($('#modal').innerHTML || document.querySelector('[role=alertdialog],[role=menu]'))
          return
        if (ST.length) closeSheet()
        return
      }
      const c = $('#car')
      if (
        c &&
        !ST.length &&
        route() === 'train' &&
        (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') &&
        !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)
      )
        c.scrollBy({ left: c.clientWidth * (ev.key === 'ArrowLeft' ? -1 : 1), behavior: 'smooth' })
    })
    on(window, 'hashchange', () => {
      ST.length = 0
      render()
      if (UI.after) {
        const f = UI.after
        UI.after = null
        f()
      }
    })
    on(
      window,
      'scroll',
      () => {
        scr.current.cur = window.scrollY
        navOn()
      },
      { passive: true },
    )
    on(document, 'visibilitychange', () => {
      if (document.visibilityState === 'visible') render()
    })
    on(
      document,
      'pointerdown',
      () => {
        if (!AC) {
          try {
            AC = new (window.AudioContext || window.webkitAudioContext)()
          } catch (e) {}
        } else if (AC.state === 'suspended') AC.resume().catch(() => {})
      },
      { passive: true },
    )
    let frW = innerWidth,
      frT = 0
    on(window, 'resize', () => {
      if (innerWidth === frW) return
      frW = innerWidth
      clearTimeout(frT)
      frT = setTimeout(fitRing, 120)
    })
    /* 12/13 Allen：畫面固定 1 倍，擋掉雙指縮放 */
    ;['gesturestart', 'gesturechange', 'gestureend'].forEach(t =>
      on(document, t, e => e.preventDefault(), { passive: false }),
    )
    on(
      document,
      'touchmove',
      e => {
        if (e.touches && e.touches.length > 1) e.preventDefault()
      },
      { passive: false },
    )
    document.fonts && document.fonts.ready.then(fitRing)
    const undrag = initDrag()
    /* 休息時間到了：嗶一次 */
    const tk = setInterval(() => {
      const a = S.active,
        x = a && a.rest
      if (x && !x.beeped && (Date.now() - x.at) / 1000 > x.target) {
        x.beeped = true
        saveActive()
        beep()
      }
    }, 250)
    return () => {
      L.forEach(([tg, t, f, o]) => tg.removeEventListener(t, f, o))
      undrag()
      clearInterval(tk)
    }
  }, [])

  const rest = r === 'workout' && S.active && S.active.rest
  return (
    <>
      <header className="navbar" id="navbar">
        <div>
          <b id="navt">{NT[r] || ''}</b>
          <span className="nb" id="navb">
            {Btns ? <Btns /> : null}
          </span>
        </div>
      </header>
      <main className="app" id="main">
        <View key={r} />
      </main>
      <div id="restbox">{rest ? <RestBar r={rest} /> : null}</div>
      <Tabs r={r} />
      <div id="minibox">{S.active && r !== 'workout' ? <Mini /> : null}</div>
      <Sheets />
      <div id="modal" />
      <Ask />
      <GlassToaster
        gather={false}
        side="top"
        align="center"
        offset={64}
        labels={{ less: '收起', clear: '清除' }}
        aria-label="提示"
      >
        {t => <GlassToast icon={t.data && t.data.icon ? <Ic n={t.data.icon} /> : null} />}
      </GlassToaster>
    </>
  )
}
