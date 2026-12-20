/* 訓練中：每個動作的組數、休息、上次紀錄 */
import { S, render } from '../core/state.js'
import { planRest } from '../core/data.js'
import {
  bestSet,
  exById,
  fmtD,
  fmtSet,
  lastOf,
  mmss,
  numIn,
  progress,
  rrFor,
  unit,
} from '../core/lib.js'
import { saveActive } from '../core/storage.js'
import { restFix } from '../core/workout.js'
import { Ic, Thumb } from '../ui/bits.jsx'
import { noteOf } from '../sheets/note.jsx'
import { ExMenu, WMenu } from '../ui/menus.jsx'
import { oid, useNow } from '../ui/hooks.js'
import { Odo } from '../ui/motion/odo.jsx'

/* 休息格：做完的組＝實際休息，未做的組＝預計休息；都可以點來改 */
function RestCell({ a, x, s, i, j }) {
  const r = a.rest
  if (s.done) {
    if (s.rest == null && j === 0 && !a.ex.slice(0, i).some(y => y.sets.some(z => z.done)))
      return <span className="rs">–</span>
    return (
      <button
        className="rs rsd"
        data-act="restcell"
        data-e={i}
        data-s={j}
        aria-label={`第 ${j + 1} 組前實際休息 ${s.rest != null ? mmss(s.rest) : '未記錄'}，按一下修改`}
      >
        {s.rest != null ? mmss(s.rest) : '–'}
      </button>
    )
  }
  if (i === 0 && j === 0 && !a.ex.some(y => y.sets.some(z => z.done)))
    return <span className="rs">–</span>
  const live = r && r.i === i && r.j === j
  return live ? (
    <LiveRest r={r} i={i} j={j} />
  ) : (
    <button
      className="rs rsp"
      data-act="restcell"
      data-e={i}
      data-s={j}
      aria-label={`第 ${j + 1} 組前休息 ${mmss(planRest(x, s))}，按一下調整`}
    >
      {mmss(planRest(x, s))}
    </button>
  )
}
function LiveRest({ r, i, j }) {
  const now = useNow(),
    over = (now - r.at) / 1000 > r.target
  return (
    <button
      className={`rs rsl ${over ? 'over' : ''}`}
      data-act="restcell"
      data-e={i}
      data-s={j}
      aria-label={`第 ${j + 1} 組前休息 ${mmss(r.target)}，計時中，按一下調整`}
    >
      {mmss(r.target)}
    </button>
  )
}
export function Clock({ a }) {
  const now = useNow()
  return <Odo as="div" className="clock" v={mmss((now - a.start) / 1000)} dir={1} />
}

function setVal(s, f, v) {
  s[f] = numIn(v)
  if (f === 'kg') delete s.kp
  saveActive()
  render()
}

function Ex({ a, x, i }) {
  const e = exById(x.id),
    prev = lastOf(x.id),
    rr = x.rr || rrFor(e, prev ? prev.sets[0].r : 10),
    pg = progress(x.id, rr),
    un = unit(e),
    note = noteOf(x.id)
  return (
    <section className="ex dgi" data-dl="act" data-di={i}>
      <div className="exh" data-dh="">
        <button
          style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, textAlign: 'left' }}
          data-act="toggle"
          data-e={i}
          aria-expanded={!!x.open}
        >
          <Thumb e={e} />
          <div className="t">
            <b>{e.n}</b>
            <div className="dash">
              {x.sets.map((s, j) => (
                <i key={j} className={s.done ? 'd' : undefined} />
              ))}
            </div>
            {!x.open && prev ? <small>上次：{fmtSet(bestSet(prev.sets), e)}</small> : null}
          </div>
        </button>
        <ExMenu i={i} />
      </div>
      {note ? <p className="exnote">{note}</p> : null}
      {x.open ? (
        <div className="sets">
          <div className={'hint ' + (pg && pg.up ? 'up' : '')}>
            <button
              className="rrb"
              data-act="rrcyc"
              data-e={i}
              aria-label="目標次數範圍，按一下更換"
            >
              {rr[0]}–{rr[1]} {un}
            </button>
            <span>
              {pg
                ? pg.txt
                : `第一次做：選一個剛好能做 ${rr[1]} ${un}的${e.u === 's' ? '難度' : '重量'}`}
            </span>
          </div>
          <div className="sr hd">
            <span>組</span>
            <span>休息</span>
            <span>{e.u === 's' ? '秒數' : '次數'}</span>
            <span>kg</span>
            <span>
              <Ic n="check" />
            </span>
          </div>
          {x.sets.map((s, j) => (
            <div className={'sr ' + (s.done ? 'd' : '')} key={j}>
              <span className="sn">{j + 1}</span>
              <RestCell a={a} x={x} s={s} i={i} j={j} />
              <input
                id={`r-${i}-${j}`}
                inputMode="numeric"
                pattern="[0-9]*"
                data-in="r"
                data-e={i}
                data-s={j}
                value={s.r ?? ''}
                placeholder={s.pr ?? ''}
                aria-label={`第 ${j + 1} 組次數`}
                onChange={ev => setVal(s, 'r', ev.target.value)}
              />
              <input
                id={`k-${i}-${j}`}
                inputMode="decimal"
                data-in="kg"
                data-e={i}
                data-s={j}
                value={s.kg ?? ''}
                placeholder={s.pk ?? ''}
                aria-label={`第 ${j + 1} 組重量`}
                onChange={ev => setVal(s, 'kg', ev.target.value)}
              />
              <button
                className="ck"
                data-act="check"
                data-e={i}
                data-s={j}
                aria-label={`完成第 ${j + 1} 組`}
              >
                <Ic n="check" />
              </button>
            </div>
          ))}
          <div className="sf">
            <button data-act="addset" data-e={i}>
              新增一組
            </button>
            {x.sets.length > 1 ? (
              <button data-act="delset" data-e={i}>
                刪除一組
              </button>
            ) : null}
          </div>
          {prev ? (
            <div className="prev">
              <span>上次 {fmtD(prev.w.start)}</span>
              {prev.sets.map((s, k) => (
                <span key={k}>{fmtSet(s, e)}</span>
              ))}
            </div>
          ) : (
            <div className="prev">第一次做這個動作</div>
          )}
        </div>
      ) : null}
    </section>
  )
}

export default function Workout() {
  const a = S.active
  restFix(a)
  const out = []
  let blk = null
  a.ex.forEach((x, i) => {
    if ((x.block || '') !== blk) {
      blk = x.block || ''
      if (blk)
        out.push(
          <div className="blk" key={'b' + i}>
            {blk}
          </div>,
        )
    }
    out.push(<Ex a={a} x={x} i={i} key={oid(x)} />)
  })
  return (
    <>
      <div className="wh">
        <div className="whl">
          <button className="ib" data-act="wdown" aria-label="返回，訓練繼續計時">
            <Ic n="back" />
          </button>
          <WMenu />
        </div>
        <Clock a={a} />
        <div className="whr">
          <button className="fin" data-act="finish">
            完成
          </button>
        </div>
      </div>
      <input
        className="wname"
        id="wname"
        value={a.name}
        aria-label="訓練名稱"
        onChange={e => {
          a.name = e.target.value
          saveActive()
          render()
        }}
      />
      {out.length ? out : <div className="empty">還沒有動作，按下面加入。</div>}
      <button className="big ghost" data-act="addex">
        <Ic n="plus" /> 新增動作
      </button>
    </>
  )
}
