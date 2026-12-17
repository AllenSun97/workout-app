/* 畫面底部固定的三樣：迷你播放器、休息計時條、分頁列 */
import { useLayoutEffect, useRef } from 'react'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { S } from '../core/state.js'
import { curEx } from '../core/analysis.js'
import { bestSet, exById, fmtSet, lastOf, mmss } from '../core/lib.js'
import { Ic, Thumb } from './bits.jsx'
import { useNow } from './hooks.js'
const TABS = [
  ['train', 'db', '訓練'],
  ['log', 'cal', '紀錄'],
  ['plans', 'list', '範本'],
  ['recovery', 'body', '部位'],
  ['coach', 'chat', '教練'],
]

/* ---------- 迷你播放器（訓練中、在別的頁面時） ---------- */
export function Mini() {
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
export function RestBar({ r }) {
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
export function Tabs({ r }) {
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
