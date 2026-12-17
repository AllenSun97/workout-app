/* 一次訓練的詳細頁（從紀錄點進來） */
import { S } from '../core/state.js'
import { BWC, exById, fmtD, fmtKg, fmtSet, fmtVol, nSets, vol } from '../core/lib.js'
import { ExInfo, Ic, Thumb } from '../ui/bits.jsx'

export function shWorkout(id, fresh) {
  const w = S.workouts.find(w => w.id === id)
  if (!w)
    return {
      title: '紀錄',
      page: fresh !== true,
      body: <div className="empty">找不到這筆紀錄。</div>,
    }
  const sec = Math.round(((w.end || w.start) - w.start) / 1000),
    dur = sec < 60 ? sec : Math.round(sec / 60)
  const msg =
    fresh === 'past' ? '已補登，紀錄和部位分析都會算進去。' : fresh === 'edit' ? '已儲存修改。' : ''
  const done = fresh === true
  return {
    title: done ? '訓練完成' : fmtD(w.start),
    page: !done,
    right: done ? null : (
      <button className="tx" data-act="pedit" data-id={w.id}>
        編輯
      </button>
    ),
    body: (
      <>
        {done ? (
          <p style={{ textAlign: 'center', fontSize: 18, fontWeight: 700, margin: '4px 0 0' }}>
            做得好！已儲存。
          </p>
        ) : msg ? (
          <p className="pmsg">{msg}</p>
        ) : null}
        <div className="card three" style={{ marginTop: 'var(--space-s)' }}>
          <div>
            <b>{dur}</b>
            <span>{sec < 60 ? '秒' : '分鐘'}</span>
          </div>
          <div>
            <b>{nSets(w)}</b>
            <span>組</span>
          </div>
          <div>
            <b>{fmtVol(vol(w))}</b>
            <span>總量 kg</span>
          </div>
        </div>
        {w.pr && w.pr.length ? (
          <div className="card">
            <div className="prh">
              <Ic n="trophy" />
              新紀錄
            </div>
            {w.pr.map(p => {
              const e = exById(p.id)
              return (
                <div className="prc" key={p.id}>
                  <Thumb e={e} />
                  <div className="t">
                    <b>{e.n}</b>
                    <span>
                      估計 1RM {fmtKg(p.v)} kg{BWC[p.id] ? '（含體重）' : ''}，比之前多 {fmtKg(p.d)}{' '}
                      kg
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}
        <p className="mute" style={{ margin: 'var(--space-l) 2px 0' }}>
          {w.manual ? '補登 · ' : ''}
          {w.name} ·{' '}
          {new Date(w.start).toLocaleString('zh-TW', {
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        {w.ex.map((x, i) => {
          const e = exById(x.id)
          return (
            <div className="trow" key={i}>
              <ExInfo e={e} id={x.id} />
              <div className="t">
                <b>{e.n}</b>
                <div className="wd-set">
                  {x.sets.map((s, k) => (
                    <span key={k}>{fmtSet(s, e)}</span>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </>
    ),
    foot: (
      <>
        <div className="btns" style={{ margin: 0 }}>
          <button className="big dark" data-act="again" data-id={w.id}>
            再做一次
          </button>
          <button
            className="big"
            style={{ background: 'var(--tile)' }}
            data-act="w2t"
            data-id={w.id}
          >
            存成範本
          </button>
        </div>
        <button
          className="big danger"
          style={{ width: '100%', marginTop: 6 }}
          data-act="delw"
          data-id={w.id}
        >
          刪除這筆紀錄
        </button>
      </>
    ),
  }
}
