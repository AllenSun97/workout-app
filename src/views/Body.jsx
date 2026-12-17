/* 部位：訓練量／恢復兩種肌肉圖 */
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useEffect, useState } from 'react'
import { S, UI, render } from '../core/state.js'
import { M, MK } from '../core/data.js'
import {
  DAY,
  RG,
  VK,
  VOL,
  VST,
  balance,
  deficits,
  dose,
  enough,
  recovery,
  sugFor,
  vstat,
  weekVol,
} from '../core/analysis.js'
import { fmtKg } from '../core/lib.js'
import { BodySvg, Thumb } from '../ui/bits.jsx'
import { SugAddMenu } from '../ui/menus.jsx'
import { bodySwitch } from '../ui/motion/rows.js'

export function SugRow({ e }) {
  return (
    <div className="sug">
      <button className="tb" data-act="exinfo" data-id={e.id} aria-label={`${e.n} 動作說明`}>
        <Thumb e={e} />
      </button>
      <div className="t">
        <b>{e.n}</b>
        <span>{dose(e)}</span>
      </div>
      <SugAddMenu e={e} />
    </div>
  )
}
const r1 = v => fmtKg(Math.round(v * 10) / 10)
const SEG = [
  { value: 'vol', label: '訓練量' },
  { value: 'rec', label: '恢復' },
]

/* 系統是不是深色模式（晚上），跟著系統切換即時更新 */
function useDark() {
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const f = () => setDark(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return dark
}
const pick = x => {
  if ((UI.bm || 'vol') === x) return
  bodySwitch(() => {
    UI.bm = x
    render()
  })
}

export default function Body() {
  const dark = useDark()
  const mode = UI.bm || 'vol',
    v = weekVol(),
    rec = recovery(),
    ok = enough()
  const cls = m => {
    if (mode === 'rec') {
      const p = rec[m].pct
      return p >= 100 ? 'r-ok' : p >= 60 ? 'r-mid' : 'r-low'
    }
    return ok ? 'v-' + vstat(m, v[m]) : ''
  }
  const lg =
    mode === 'rec'
      ? [
          ['var(--vok)', '已恢復'],
          ['var(--vlow)', '恢復中'],
          ['var(--vlow2)', '還很累'],
        ]
      : [
          ['var(--vlow2)', '明顯不足'],
          ['var(--vlow)', '偏少'],
          ['var(--vok)', '剛好'],
          ['var(--vhi)', '偏多'],
        ]
  return (
    <>
      <div className="top">
        <h1>部位</h1>
      </div>
      {dark ? (
        /* 晚上用回舊版的切換鈕（白膠囊配黑字），不用 Liquid Glass */
        <div className="segw">
          <div className="seg" role="tablist" aria-label="顯示方式">
            {SEG.map(o => (
              <button
                key={o.value}
                type="button"
                role="tab"
                aria-selected={mode === o.value}
                className={mode === o.value ? 'on' : ''}
                onClick={() => pick(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="segw">
          <GlassTabs
            options={SEG}
            value={mode}
            onValueChange={pick}
            aria-label="顯示方式"
            size="lg"
            className="segg w-full"
            highlightClassName="seghl"
          />
        </div>
      )}
      <div className="card">
        <div className="bodies">
          <figure>
            <BodySvg side="f" cls={cls} tap />
            <figcaption>正面</figcaption>
          </figure>
          <figure>
            <BodySvg side="b" cls={cls} tap />
            <figcaption>背面</figcaption>
          </figure>
        </div>
        {mode === 'vol' && !ok ? (
          <p className="cap" style={{ fontSize: 14, marginTop: 'var(--space-m)' }}>
            近兩週訓練少於 2 次，資料還不夠判斷。先照範本練幾次。
          </p>
        ) : (
          <div className="legend">
            {lg.map(([c, t]) => (
              <span key={t}>
                <i style={{ background: c }} />
                {t}
              </span>
            ))}
          </div>
        )}
        <p className="cap">點肌肉看詳細和建議動作</p>
      </div>
      {mode === 'vol' ? <Vol v={v} ok={ok} /> : <Rec rec={rec} />}
    </>
  )
}

function Vol({ v, ok }) {
  const df = deficits(v),
    bl = balance()
  const rows = VK.slice().sort(
    (a, b) => v[a] / (VOL[a][0] || VOL[a][1]) - v[b] / (VOL[b][0] || VOL[b][1]),
  )
  return (
    <>
      {df.length ? (
        <div className="h2">
          <h2>優先補強</h2>
        </div>
      ) : null}
      {df.map(m => (
        <div className="card def" key={m}>
          <button className="bar" data-act="mus" data-m={m} style={{ margin: 0 }}>
            <b>{M[m]}</b> <span className={'st ' + vstat(m, v[m])}>{VST[vstat(m, v[m])]}</span>
            <p>
              近兩週平均每週 {r1(v[m])} 組，建議 {VOL[m][0]}–{VOL[m][1]} 組
            </p>
          </button>
          {sugFor(m).map(e => (
            <SugRow e={e} key={e.id} />
          ))}
        </div>
      ))}
      {bl ? (
        <>
          <div className="h2">
            <h2>平衡（近 4 週）</h2>
          </div>
          <div className="card" style={{ paddingBlock: 6 }}>
            {bl.map(b => (
              <div className="bal" key={b.n}>
                <i className="dot" style={{ background: `var(--v${b.s})` }} />
                <div className="t">
                  <b>{b.n}</b>
                  <small>{b.s === 'ok' ? b.ok : b.tip}</small>
                </div>
                <span className="v">{b.v}</span>
              </div>
            ))}
          </div>
        </>
      ) : null}
      <div className="h2">
        <h2>每週有效組數</h2>
      </div>
      <div className="card">
        {rows.map(m => {
          const [lo, hi] = VOL[m],
            mx = hi * 1.3,
            st = ok ? vstat(m, v[m]) : 'na'
          return (
            <button className="bar" data-act="mus" data-m={m} key={m}>
              <div className="l">
                {M[m]}
                <span>
                  {r1(v[m])}{' '}
                  <small>
                    ／ {lo ? lo + '–' : '最多 '}
                    {hi}
                  </small>
                </span>
              </div>
              <div className="tr">
                <b
                  className="band"
                  style={{ left: (lo / mx) * 100 + '%', width: ((hi - lo) / mx) * 100 + '%' }}
                />
                <i
                  style={{
                    width:
                      v[m] > 0 || st === 'na' ? Math.min(100, (v[m] / mx) * 100) + '%' : '10px',
                    '--gl': st === 'na' ? 'transparent' : `var(--v${st})`,
                    background: st === 'na' ? 'var(--mute)' : `var(--v${st})`,
                  }}
                />
              </div>
            </button>
          )
        })}
      </div>
      <p className="sync">
        算法：近兩週每週平均。主要肌群 1 組、輔助 0.5 組；少於 5 下的組不算；同一次訓練同一肌群超過
        10 組，多的每組算半組。綠色區間是建議範圍。
        <br />
        <button className="lnk" data-act="src">
          資料來源與算法
        </button>
      </p>
    </>
  )
}

function Rec({ rec }) {
  const list = MK.filter(m => m !== 'hipflex')
    .map(k => Object.assign({ k }, rec[k]))
    .sort((a, b) => a.pct - b.pct)
  const nOk = list.filter(o => o.pct >= 100).length,
    last = S.workouts[0]
  return (
    <>
      <div className="card three">
        <div>
          <b>{last ? Math.floor((Date.now() - (last.end || last.start)) / DAY) : '–'}</b>
          <span>距上次訓練（天）</span>
        </div>
        <div>
          <b style={{ color: 'var(--s-ok)' }}>{nOk}</b>
          <span>已恢復</span>
        </div>
        <div>
          <b style={{ color: 'var(--s-mid)' }}>{list.length - nOk}</b>
          <span>恢復中</span>
        </div>
      </div>
      <div className="card">
        {list.map(o => (
          <button className="bar" data-act="mus" data-m={o.k} key={o.k}>
            <div className="l">
              {M[o.k]}
              <span>{o.pct}%</span>
            </div>
            <div className="tr">
              <i
                style={{
                  width: o.pct + '%',
                  '--gl': RG(o.pct)[0],
                  background: `linear-gradient(90deg,${RG(o.pct)[0]},${RG(o.pct)[1]})`,
                }}
              />
            </div>
            {o.pct < 100 ? <small className="mute">約 {o.left} 小時後恢復</small> : null}
          </button>
        ))}
      </div>
      <p className="sync">
        算法：每一組都會累積疲勞，疲勞隨時間消退；大肌群（腿、臀、下背）消退得慢，小肌群快。離心為主的動作和
        4 週沒做過的動作疲勞較多。只是參考，身體感覺優先。
        <br />
        <button className="lnk" data-act="src">
          資料來源與算法
        </button>
      </p>
    </>
  )
}
