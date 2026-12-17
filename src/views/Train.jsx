/* 首頁（Workout）：恢復圓環、本週、範本、最近的訓練 */
import { useEffect, useRef, useState } from 'react'
import { S } from '../core/state.js'
import { M, MK } from '../core/data.js'
import { ARC, ARCR, HL, RG, TW, deficits, recovery, streak, weekStart } from '../core/analysis.js'
import { WD, byLast, dk, exById, fmtD, fmtVol, nSets, vol } from '../core/lib.js'
import { Ic, Thumb } from '../ui/bits.jsx'
import { GlassCard } from '@/components/liquid-glass'
import { PlusMenu } from '../ui/menus.jsx'

export function tMus(t) {
  const c = {}
  t.ex.forEach(x => exById(x.id).p.forEach(m => (c[m] = (c[m] || 0) + x.sets.length)))
  const k = Object.keys(c).sort((a, b) => c[b] - c[a])
  return (
    k
      .slice(0, 2)
      .map(m => M[m])
      .join('、') + (k.length > 2 ? `，及另 ${k.length - 2} 個` : '')
  )
}

export function WRow({ w }) {
  const dur = Math.round(((w.end || w.start) - w.start) / 60000)
  return (
    <button className="row" data-act="wdetail" data-id={w.id}>
      <Thumb e={exById(w.ex[0]?.id)} />
      <div className="t">
        <b>{w.name}</b>
        <span>
          {fmtD(w.start)} · {dur} 分 · {nSets(w)} 組 · {fmtVol(vol(w))} kg
        </span>
      </div>
      <Ic n="next" />
    </button>
  )
}

const Fade = ({ id, g, mid = 1 }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" {...g}>
    <stop offset="0" stopColor="#fff" stopOpacity="0" />
    <stop offset=".5" stopColor="#fff" stopOpacity={mid} />
    <stop offset="1" stopColor="#fff" stopOpacity="0" />
  </linearGradient>
)
const gAttr = h => Object.fromEntries([...h.g.matchAll(/(\w+)="([^"]+)"/g)].map(m => [m[1], m[2]]))

/* 圓環中間玻璃圓鏡的光學：折射減弱、只彎邊緣，圓弧穿過玻璃還看得清楚 */
const RING_GLASS = { bendDepth: 0.25, refraction: 0.5 }

/* 固定在畫面上的那個圓環：滑動部位時只換顏色和長度，有過渡動畫 */
function RingSvgs({ k, p }) {
  const [c0, c1] = RG(p),
    v = Math.min(1, Math.max(0, (p - 5.6) / 33.3)) * 100
  const h1 = HL(82 + TW / 2 - 2),
    h2 = HL(82 - TW / 2 + 1.5),
    h3 = HL(87)
  return (
    <>
      <svg className="tube" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <mask id={'tm-' + k} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
            <path d={ARC} stroke="#fff" strokeWidth={TW + 2} fill="none" strokeLinecap="round" />
            <path d={ARC} stroke="#000" strokeWidth={TW} fill="none" strokeLinecap="round" />
          </mask>
          <Fade id={'hg-' + k} g={gAttr(h1)} />
          <Fade id={'hi-' + k} g={gAttr(h2)} />
        </defs>
        <path className="t-body" d={ARC} pathLength="100" fill="none" stroke="rgb(20 40 30/0.07)" strokeWidth={TW} strokeLinecap="round" style={{ strokeWidth: TW + 'px' }} />
        <path
          className="t-rim"
          d={ARC}
          fill="none"
          style={{ strokeWidth: TW + 2 + 'px' }}
          mask={`url(#tm-${k})`}
        />
        <path className="t-hi" d={h1.d} fill="none" strokeWidth="1.5" style={{ stroke: `url(#hg-${k})` }} />
        <path className="t-hi2" d={h2.d} fill="none" strokeWidth="1.2" style={{ stroke: `url(#hi-${k})` }} />
      </svg>
      {/* color 不會畫出來（線條都用漸層）；跟著百分比變，玻璃才會重拍這個圓弧 */}
      <svg className="liq" viewBox="0 0 200 200" aria-hidden="true" style={{ color: `rgb(${Math.round(p * 2) % 256} 0 0)` }}>
        <defs>
          <linearGradient id={'rg-' + k} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={c0} />
            <stop offset="1" stopColor={c1} />
          </linearGradient>
          <Fade id={'lg-' + k} g={gAttr(h3)} mid=".7" />
        </defs>
        <path
          className="l-fill"
          d={ARC}
          fill="none"
          strokeWidth="21"
          strokeLinecap="round"
          pathLength="100"
          style={{ stroke: `url(#rg-${k})`, strokeDasharray: `${Math.max(p, 0.001)} 200` }}
        />
        <path
          className="l-body"
          d={ARCR(86.5)}
          fill="none"
          pathLength="100"
          style={{ strokeDasharray: `${Math.max(p - 1.5, 0)} 200`, strokeDashoffset: -0.8 }}
        />
        <path
          className="l-spec"
          d={h3.d}
          fill="none"
          pathLength="100"
          style={{ stroke: `url(#lg-${k})`, strokeDasharray: `${v} 200` }}
        />
      </svg>
    </>
  )
}

function Dial({ list }) {
  const car = useRef(null),
    [ci, setCi] = useState(0),
    first = useRef(true)
  useEffect(() => {
    const c = car.current
    if (!c) return
    const on = () => {
      if (!c.clientWidth) return /* 分頁藏起來時寬度是 0，除下去會得到 NaN */
      const i = Math.round(c.scrollLeft / c.clientWidth)
      setCi(v => (v === i ? v : i))
    }
    c.addEventListener('scroll', on, { passive: true })
    return () => c.removeEventListener('scroll', on)
  }, [])
  const i = Math.min(Math.max(0, ci || 0), list.length - 1),
    cur = list[i],
    [c0, c1] = RG(cur.pct)
  const nt = first.current
  useEffect(() => {
    first.current = false
  }, [])
  /* 換部位時圓弧會變：叫玻璃重拍，動畫（0.7 秒）結束再拍一次 */
  const glass = useRef(null)
  useEffect(() => {
    const g = glass.current
    if (!g) return
    const poke = () => g.dispatchEvent(new Event('glass-measure'))
    poke()
    const t = setTimeout(poke, 800)
    return () => clearTimeout(t)
  }, [cur.k, cur.pct])
  return (
    <div className="dial">
      <div
        className={'ring rfix' + (nt ? ' nt' : '')}
        aria-hidden="true"
        style={{ '--rc0': c0, '--rc1': c1 }}
      >
        <RingSvgs k="fx" p={cur.pct} />
        {/* 圓環中間一片透明的 Liquid Glass 圓鏡：邊緣壓在圓弧內側，把彩色的圓弧折彎（套件沒有環狀的玻璃） */}
        <GlassCard ref={glass} className="rglass rounded-full" blur={0} tint={0.12} optics={RING_GLASS} />
      </div>
      <div className="car" id="car" ref={car} data-glass-skip="">
        {list.map(o => (
          <div className="slide" data-go="recovery" data-bm="rec" data-p={o.pct} key={o.k}>
            <div className="ring gh" style={{ '--gl': RG(o.pct)[0] }}>
              <div className="rt">
                <b>{M[o.k]}</b>
                <strong>
                  {o.pct}
                  <em>%</em>
                </strong>
                <span>
                  <i
                    style={{
                      color: `var(${o.pct >= 100 ? '--s-ok' : o.pct >= 60 ? '--s-mid' : '--s-low'})`,
                    }}
                  >
                    {o.pct >= 100 ? '已恢復' : o.pct >= 60 ? '恢復中' : '還很累'}
                  </i>
                  <u>
                    {o.pct < 100
                      ? `約 ${o.left} 小時`
                      : o.last
                        ? `${Math.floor((Date.now() - o.last) / 864e5) || '不到 1'} 天沒練`
                        : '還沒練過'}
                  </u>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="sw" data-one={list.length < 2 ? '' : undefined}>
        <button data-act="car" data-d="-1" aria-label="上一個部位">
          <Ic n="back" />
        </button>
        <span
          id="swl"
          data-go="recovery"
          data-bm="rec"
          role="link"
          style={{ cursor: 'pointer', flex: 1, textAlign: 'center' }}
        >
          <b>{M[cur.k]}</b>
          {list.length > 1 ? ` · ${i + 1}/${list.length}` : ''}
        </span>
        <button data-act="car" data-d="1" aria-label="下一個部位">
          <Ic n="next" />
        </button>
      </div>
    </div>
  )
}

export const TrainBtns = () => (
  <>
    <button className="ib" data-go="log" aria-label="日曆">
      <Ic n="cal" />
    </button>
    <PlusMenu today />
  </>
)

export default function Train() {
  const rec = recovery()
  /* 12/8 Allen：列出全部部位，從完全恢復的排到最沒恢復的 */
  const list = MK.map(k => Object.assign({ k }, rec[k])).sort(
    (a, b) => b.pct - a.pct || a.left - b.left || !a.last - !b.last || a.last - b.last,
  )
  const ws = weekStart(Date.now()),
    today = dk(Date.now())
  const done = new Set(S.workouts.filter(w => w.start >= ws).map(w => dk(w.start)))
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ws)
    d.setDate(d.getDate() + i)
    return d
  })
  const wk = S.workouts.filter(w => w.start >= ws)
  const tp = S.profile.tpls.filter(t => !t.sample).sort(byLast)
  const df = deficits()
  return (
    <>
      <div className="top home">
        <h1>Workout</h1>
        <TrainBtns />
      </div>
      <Dial list={list} />
      <div className="kpi">
        <div>
          <span>連續週數</span>
          <b>
            {streak()}
            <em>週</em>
          </b>
        </div>
        <div>
          <span>本週訓練</span>
          <b>
            {wk.length}
            <em>次</em>
          </b>
        </div>
        <div>
          <span>本週總量 (kg)</span>
          <b>{fmtVol(wk.reduce((s, w) => s + vol(w), 0))}</b>
        </div>
      </div>
      <div className="btns">
        <button className="big dark" data-act="blank">
          空白訓練
        </button>
        <button className="big accb" data-go="plans">
          從範本開始
        </button>
      </div>
      {df.length ? (
        <button className="card nudge" data-go="recovery" data-bm="vol">
          <Ic n="body" />
          <span className="nd">
            <b>{df.map(m => M[m]).join('、')}</b>
            <small>近兩週練得比較少，看看怎麼補</small>
          </span>
          <Ic n="next" />
        </button>
      ) : null}
      <div className="card" id="wk">
        <div className="h2" style={{ marginTop: 0 }}>
          <h2>我的一星期</h2>
          <button data-go="log" aria-label="看紀錄">
            <Ic n="next" />
          </button>
        </div>
        <div className="wk">
          {days.map(d => {
            const k = dk(d.getTime()),
              on = done.has(k)
            return (
              <div key={k}>
                <div className={`dy ${on ? 'on' : ''} ${k === today ? 'today' : ''}`}>
                  {on ? <Ic n="bb" /> : d.getDate()}
                </div>
                <small className={on ? 'on' : ''}>{WD[d.getDay()]}</small>
              </div>
            )
          })}
        </div>
      </div>
      <div className="h2">
        <h2>我的範本</h2>
        <button data-go="plans">檢視全部</button>
      </div>
      <div className="hs">
        {tp.length ? (
          tp.map(t => (
            <button className="tc" data-act="tpl" data-id={t.id} key={t.id}>
              <b>{t.name}</b>
              <span className="mute" style={{ fontSize: 13 }}>
                {tMus(t)}
              </span>
              <span className="pill">{Math.round(nSets(t) * 2.6 + 5)}m</span>
            </button>
          ))
        ) : (
          <button className="empty" style={{ flex: 1 }} data-go="plans">
            還沒有自己的範本。到「範本」頁把範例另存一份，就能照自己的需要改。
          </button>
        )}
      </div>
      <div className="h2">
        <h2>最近的訓練</h2>
        <button data-go="log">全部紀錄</button>
      </div>
      {S.workouts.length ? (
        <div className="list">
          {S.workouts.slice(0, 3).map(w => (
            <WRow w={w} key={w.id} />
          ))}
        </div>
      ) : (
        <div className="empty">完成第一次訓練後，紀錄會出現在這裡。</div>
      )}
      <p className="sync">{S.note}</p>
    </>
  )
}
