/* 整個 App 的外框：標題列、頁面、分頁列、迷你播放器、休息計時條、表單、對話框、提示 */
import { navigate } from '../core/nav.js'
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { GlassToaster, GlassToast, toast as gToast } from '@/components/liquid-glass/glass-toast'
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
import { ToastIcon } from './ToastIcon.jsx'
import { DG, initDrag } from './drag.js'
import { wheelPick } from './wheel.js'
import { unlockAudio, watchRest } from './rest-alarm.js'
import { fitRing, homeScroll, navOn } from './page-layout.js'
import { Mini, RestBar, Tabs } from './BottomBars.jsx'
import { Sheets } from './Sheets.jsx'
import { Ask } from './AskDialog.jsx'
import { pageIn, pageOut } from './motion/page.js'
import { watchDetails } from './motion/rows.js'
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
const $ = s => document.querySelector(s)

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
    pageIn(r)
    requestAnimationFrame(fitRing)
  }, [r])

  useEffect(() => {
    host.toast = (t, ms, icon) => {
      gToast.dismiss?.()
      gToast(t, { duration: ms || 2200, data: { icon } })
    }
    host.dismissToasts = () => gToast.dismiss?.()
    host.wheelPick = wheelPick
    host.beforeRender = () => pageOut(route())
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
        navigate(b.dataset.go)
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
    on(document, 'pointerdown', unlockAudio, { passive: true })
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
    const undetails = watchDetails()
    const undrag = initDrag()
    const unwatch = watchRest()
    return () => {
      L.forEach(([tg, t, f, o]) => tg.removeEventListener(t, f, o))
      undrag()
      unwatch()
      undetails()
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
      <div id="restbox">
        {rest ? <RestBar r={rest} enter={prev.current === 'workout'} /> : null}
      </div>
      <Tabs r={r} />
      <div id="minibox">{S.active && r !== 'workout' ? <Mini /> : null}</div>
      <Sheets />
      <div id="modal" />
      <Ask />
      <GlassToaster
        gather={false}
        tint={0.9}
        className="w-[min(17rem,calc(100vw-2rem))]!"
        side="top"
        align="center"
        offset={64}
        labels={{ less: '收起', clear: '清除' }}
        aria-label="提示"
      >
        {t => <GlassToast icon={t.data && t.data.icon ? <ToastIcon n={t.data.icon} /> : null} />}
      </GlassToaster>
    </>
  )
}
