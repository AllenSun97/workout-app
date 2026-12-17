/* 補登／編輯過去的訓練 */
import { S, UI, render } from '../core/state.js'
import { M } from '../core/data.js'
import { exById, fmtD, fmtKg, isoD, numIn, tplsUsed } from '../core/lib.js'
import { pPrev, pStart, pSum } from '../core/past.js'
import { ExInfo, Ic } from '../ui/bits.jsx'
import { oid } from '../ui/hooks.js'

function pDate(k, v) {
  const P = UI.P
  P[k] = v
  if (k === 'time') {
    render()
    return
  }
  const st = pStart(P)
  if (!P.id && !isNaN(st))
    P.ex.forEach(x => {
      const pv = pPrev(x.id, st)
      if (!pv) return
      x.sets.forEach((z, j) => {
        if (z.ed) return
        const q = pv[Math.min(j, pv.length - 1)]
        z.r = q.r === '' || q.r == null ? '' : String(q.r)
        z.kg = q.kg === '' || q.kg == null ? '' : fmtKg(q.kg)
      })
    })
  render()
}
export function shPast() {
  const P = UI.P,
    today = isoD(Date.now()),
    t0 = pStart(P),
    tp = tplsUsed()
  const exh = P.ex.map((x, i) => {
    const e = exById(x.id),
      un = e.u === 's' ? '秒數' : '次數'
    const pin = (s, f) => ev => {
      s.ed = 1
      s[f] = numIn(ev.target.value)
      render()
    }
    return (
      <section className="ex dgi" data-dl="past" data-di={i} key={oid(x)}>
        <div className="exh" data-dh="">
          <ExInfo e={e} id={x.id} style={{ borderRadius: 16 }} />
          <button className="t ptg" data-act="ptog" data-e={i} aria-expanded={!!x.open}>
            <b>{e.n}</b>
            <small>{x.open ? e.p.map(m => M[m]).join('、') : pSum(x, e)}</small>
            <Ic n="next" c="i chv" />
          </button>
          <button className="del" data-act="pexdel" data-i={i} aria-label={`移除 ${e.n}`}>
            <Ic n="x" />
          </button>
        </div>
        {x.open ? (
          <div className="sets">
            <div className="sr p hd">
              <span>組</span>
              <span>{un}</span>
              <span>kg</span>
            </div>
            {x.sets.map((s, j) => (
              <div className="sr p" key={j}>
                <span className="sn">{j + 1}</span>
                <input
                  id={`pr-${i}-${j}`}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  data-pin="r"
                  data-e={i}
                  data-s={j}
                  value={s.r ?? ''}
                  placeholder="0"
                  aria-label={`${e.n} 第 ${j + 1} 組${un}`}
                  onChange={pin(s, 'r')}
                />
                <input
                  id={`pk-${i}-${j}`}
                  inputMode="decimal"
                  data-pin="kg"
                  data-e={i}
                  data-s={j}
                  value={s.kg ?? ''}
                  placeholder={e.eq === 'bw' ? '徒手' : '–'}
                  aria-label={`${e.n} 第 ${j + 1} 組重量`}
                  onChange={pin(s, 'kg')}
                />
              </div>
            ))}
            <div className="sf">
              <button data-act="paddset" data-e={i}>
                新增一組
              </button>
              {x.sets.length > 1 ? (
                <button data-act="pdelset" data-e={i}>
                  刪除一組
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
    )
  })
  return {
    title: P.id ? '編輯紀錄' : '補登訓練',
    body: (
      <>
        <div className="pf">
          <label className="fld">
            日期
            <input
              type="date"
              id="pdate"
              max={today}
              value={P.date}
              onChange={e => pDate('date', e.target.value)}
            />
          </label>
          <label className="fld">
            開始時間
            <input
              type="time"
              id="ptime"
              value={P.time}
              onChange={e => pDate('time', e.target.value)}
            />
          </label>
        </div>
        <div className="pf n">
          <label className="fld">
            名稱
            <input
              id="pname"
              value={P.name}
              placeholder={'自由訓練 ' + (isNaN(t0) ? '' : fmtD(t0))}
              onChange={e => {
                P.name = e.target.value
                render()
              }}
            />
          </label>
          <label className="fld">
            分鐘
            <input
              id="pmin"
              inputMode="numeric"
              pattern="[0-9]*"
              value={P.min}
              onChange={e => {
                P.min = e.target.value.replace(/[^0-9]/g, '')
                render()
              }}
            />
          </label>
        </div>
        {S.active && !P.id ? (
          <p className="pmsg">進行中的訓練會另外記錄，這裡不用重複填。</p>
        ) : null}
        {P.id ? null : (
          <>
            <div className="h2 ps">
              <h2>從範本帶入</h2>
            </div>
            <div className="chips">
              {tp.map(t => (
                <button
                  key={t.id}
                  className={P.tpl === t.id ? 'on' : undefined}
                  data-act="ptpl"
                  data-id={t.id}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="h2 ps">
          <h2>動作（{P.ex.length}）</h2>
        </div>
        <div className="pexs">
          {exh.length ? (
            exh
          ) : (
            <div className="empty">
              從上面選一個範本，或按下面加入動作。
              <br />
              次數空白或 0 的組不會記錄。
            </div>
          )}
        </div>
        <button className="big ghost" data-act="paddex">
          <Ic n="plus" /> 新增動作
        </button>
      </>
    ),
    foot: (
      <button
        className="big dark"
        style={{ width: '100%' }}
        data-act="psave"
        disabled={!P.ex.length}
      >
        {P.id ? '儲存修改' : '儲存紀錄'}
      </button>
    ),
  }
}

/* 一筆訓練的詳細；剛完成時是從下面升上來的「訓練完成」 */
