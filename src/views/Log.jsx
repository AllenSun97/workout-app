/* 紀錄：月曆（當月在最下面）＋全部訓練 */
import { S, UI } from '../core/state.js'
import { dk, isoD, k2iso, moOf } from '../core/lib.js'
import { Ic } from '../ui/bits.jsx'
import { PlusMenu } from '../ui/menus.jsx'
import { WRow } from './Train.jsx'

export const LogBtns = () => <PlusMenu />

function Month({ i, now, done, today }) {
  const m = new Date(now.getFullYear(), now.getMonth() - i, 1)
  const off = (m.getDay() + 6) % 7,
    n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  const selM = UI.day ? moOf(UI.day) : 0
  const sel = UI.day && i === selM ? done[UI.day] || [] : null
  const md = UI.day ? UI.day.split('-').slice(1).join('/') : ''
  return (
    <>
      <div className="mo" data-mo={i}>
        <h3>
          {m.getFullYear()} 年 {m.getMonth() + 1} 月
        </h3>
        <div className="cal">
          {['週一', '週二', '週三', '週四', '週五', '週六', '週日'].map(d => (
            <div className="wd" key={d}>
              {d}
            </div>
          ))}
          {Array.from({ length: off }, (_, j) => (
            <div key={'o' + j} />
          ))}
          {Array.from({ length: n }, (_, j) => {
            const t = new Date(m.getFullYear(), m.getMonth(), j + 1).getTime(),
              k = dk(t),
              on = !!done[k]
            return (
              <button
                key={k}
                className={`cd ${on ? 'on' : ''} ${k === today ? 'today' : ''} ${UI.day === k ? 'sel' : ''}`}
                data-act="day"
                data-k={k}
                aria-label={`${m.getMonth() + 1} 月 ${j + 1} 日${on ? '，有訓練' : ''}`}
              >
                {on ? <Ic n="bb" /> : j + 1}
              </button>
            )
          })}
        </div>
      </div>
      <div className="dayp" data-m={i}>
        {sel ? (
          <>
            <div className="h2">
              <h2>{md} 的訓練</h2>
              <button data-act="day" data-k="">
                顯示全部
              </button>
            </div>
            {sel.length ? (
              <div className="list">
                {sel.map(w => (
                  <WRow w={w} key={w.id} />
                ))}
              </div>
            ) : (
              <div className="empty">這天沒有訓練。</div>
            )}
            {k2iso(UI.day) <= isoD(Date.now()) ? (
              <button
                className="big ghost"
                style={{ marginTop: 'var(--space-s)' }}
                data-act="pnew"
                data-k={UI.day}
              >
                <Ic n="plus" /> 補登 {md} 的訓練
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </>
  )
}

export default function Log() {
  const now = new Date(),
    first = S.workouts.length ? Math.min(...S.workouts.map(w => w.start)) : Date.now()
  const fd = new Date(first)
  /* 12/9 Allen：當月在最下面、一進來就停在當月，往上滑看更早的月份（至少一年，最多三年） */
  let months = (now.getFullYear() - fd.getFullYear()) * 12 + now.getMonth() - fd.getMonth() + 1
  months = Math.min(Math.max(months, 12), 36)
  const done = {}
  S.workouts.forEach(w => {
    const k = dk(w.start)
    ;(done[k] = done[k] || []).push(w)
  })
  const today = dk(Date.now())
  const old = Array.from({ length: months - 1 }, (_, n) => months - 1 - n)
  return (
    <>
      <div className="top">
        <h1>紀錄</h1>
        <LogBtns />
      </div>
      {old.map(i => (
        <Month key={i} i={i} now={now} done={done} today={today} />
      ))}
      <div className="lognow">
        <Month i={0} now={now} done={done} today={today} />
        <p
          className="mute"
          style={{
            fontSize: 12.5,
            lineHeight: '18px',
            margin: 'var(--space-s) 4px 0',
            textAlign: 'center',
          }}
        >
          往上滑看更早的月份 · 點日期可查看或補登
        </p>
        <div className="h2">
          <h2>全部訓練（{S.workouts.length}）</h2>
        </div>
        {S.workouts.length ? (
          <div className="list">
            {S.workouts.slice(0, 60).map(w => (
              <WRow w={w} key={w.id} />
            ))}
          </div>
        ) : (
          <div className="empty">還沒有紀錄。按右上角＋或從範本開始第一次訓練。</div>
        )}
      </div>
    </>
  )
}
