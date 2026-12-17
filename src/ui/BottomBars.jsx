/* 畫面底部固定的三樣：迷你播放器、休息計時條、分頁列 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { GlassLens } from '@/components/liquid-glass/glass-lens'
import { S, route } from '../core/state.js'
import { curEx } from '../core/analysis.js'
import { RM, bestSet, exById, fmtSet, lastOf, mmss } from '../core/lib.js'
import { Ic, IcIn, Thumb } from './bits.jsx'
import { useNow } from './hooks.js'
import { Odo } from './motion/odo.jsx'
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
        <Odo className={'c ' + (r && el > r.target ? 'over' : '')} v={mmss(el)} dir={1} />
      </span>
    </button>
  )
}
/* ---------- 休息計時條（進度條交給瀏覽器跑，不靠每秒重畫） ---------- */
/* 進出場：一直待在訓練頁時，休息開始從下面彈上來（rin），結束時留一個殘影往下收（out）；換頁時直接出現或消失，跟原本 App 一樣 */
const restIn = enter => el => {
  if (el && enter && !RM()) {
    el.classList.add('rin')
    el.addEventListener('animationend', () => el.classList.remove('rin'), { once: true })
  }
  return () => {
    if (!el || RM() || route() !== 'workout' || !el.parentNode) return
    const g = el.cloneNode(true),
      box = el.parentNode
    g.classList.remove('rin')
    g.classList.add('out')
    g.inert = true
    box.appendChild(g)
    setTimeout(() => g.remove(), 230)
  }
}
export function RestBar({ r, enter }) {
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
    <div className="restbar" role="timer" ref={useCallback(restIn(enter), [])}>
      <div className="r1">
        <Odo as="b" className={over ? 'over' : undefined} v={mmss(el)} dir={1} />
        <span className="tg tt">/ {mmss(r.target)}</span>
      </div>
      <div className="pb">
        <i ref={bar} className={over ? 'over' : undefined} />
      </div>
    </div>
  )
}

/* ---------- 分頁列：Liquid Glass 鏡片在分頁之間滑動 ---------- */
/* 選中分頁的底色（要和 app.css 的 --tabrest 同一個色），跟著系統的深淺色換 */
function useTabRest() {
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const f = () => setDark(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return dark ? '#39413d' : '#e4e7ea'
}

export function Tabs({ r }) {
  const cur = r === 'workout' ? null : r
  const hole = useTabRest()
  /* 鏡片自己的 WebGL 畫布不要被別的玻璃拍進去：別的玻璃讀它時要等顯示卡畫完，換頁會卡一下 */
  const host = useRef(null)
  useLayoutEffect(() => {
    host.current?.querySelector(':scope > canvas')?.setAttribute('data-glass-skip', '')
  })
  return (
    <nav className="tabs" aria-label="主選單">
      <div ref={host} role="tablist" data-glass-host="" className="relative isolate">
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
            {/* 玻璃鏡片靠這塊找到選中的分頁、拿它的顏色當鏡片的顏色；它本身不畫出來，所以停下來不會有綠底 */}
            {k === cur ? <span aria-hidden="true" data-glass-highlight="" className="tabhl absolute inset-0" /> : null}
            <span className="ic" aria-hidden="true">
              <IcIn n={n + '-o'} c="i o" />
              <IcIn n={n + '-f'} c="i f" hole={hole} />
            </span>
            {t}
          </a>
        ))}
      </div>
    </nav>
  )
}
