/* 範本：看內容、改組數和次數、另存成我的範本 */
import { Odo } from '../ui/motion/odo.jsx'
import { S, UI, findTpl, render } from '../core/state.js'
import { M, PROG } from '../core/data.js'
import { exById, rrFor, unit } from '../core/lib.js'
import { saveProfile } from '../core/storage.js'
import { ExInfo, Ic } from '../ui/bits.jsx'
import { oid } from '../ui/hooks.js'

const later = (k, ms, fn) => {
  clearTimeout(later[k])
  later[k] = setTimeout(fn, ms)
}
const NW = { whiteSpace: 'nowrap' }
export function shTpl(id) {
  const t = findTpl(id)
  if (!t) return { title: '範本', page: true, body: <div className="empty">找不到這個範本。</div> }
  if (t.sample) {
    const pr = PROG[t.prog]
    return {
      title: '範例範本',
      page: true,
      cur: t.id,
      body: (
        <>
          <h3 className="tsh">{t.name}</h3>
          <p className="pmsg">
            範例是固定的公式，不能直接修改。想調整，就按下方
            <span style={NW}>「另存成我的範本」</span>改自己那份。
          </p>
          {pr ? (
            <p className="mute" style={{ fontSize: 13, margin: 'var(--space-s) 4px 0' }}>
              {pr[0]}：{pr[1]}
            </p>
          ) : null}
          {t.ex.map((x, i) => {
            const e = exById(x.id),
              rr = x.rr || rrFor(e, x.sets[0] && x.sets[0].r)
            return (
              <div className="trow" key={i}>
                <ExInfo e={e} id={x.id} />
                <div className="t">
                  <b>{e.n}</b>
                  <span>
                    {e.p.map(m => M[m]).join('、')} ·{' '}
                    <b className="tro">
                      {x.sets.length} 組 · {rr[0]}–{rr[1]} {unit(e)}
                    </b>
                  </span>
                </div>
              </div>
            )
          })}
        </>
      ),
      foot: (
        <>
          <button className="big dark" style={{ width: '100%' }} data-act="tstart">
            開始訓練
          </button>
          <button
            className="big"
            style={{ width: '100%', marginTop: 6, background: 'var(--tile)' }}
            data-act="tcopy"
          >
            另存成我的範本
          </button>
        </>
      ),
    }
  }
  return {
    title: '範本',
    page: true,
    cur: t.id,
    body: (
      <>
        <label className="fld">
          名稱
          <input
            id="tname"
            data-id={t.id}
            value={t.name}
            onChange={e => {
              t.name = e.target.value
              render()
              later('t', 500, saveProfile)
            }}
          />
        </label>
        {t.ex.length ? (
          t.ex.map((x, i) => {
            const e = exById(x.id),
              rr = x.rr || rrFor(e, x.sets[0] && x.sets[0].r)
            return (
              <div className="trow dgi" data-dl="tpl" data-di={i} data-dh="" key={oid(x)}>
                <ExInfo e={e} id={x.id} />
                <div className="t">
                  <b>{e.n}</b>
                  <span>
                    {e.p.map(m => M[m]).join('、')}
                    {x.block ? ' · ' + x.block : ''}
                  </span>
                  <div>
                    <div className="step">
                      <button data-act="tset" data-i={i} data-d="-1" aria-label="少一組">
                        −
                      </button>
                      <span>
                        <Odo as="i" className="odo" v={x.sets.length} /> 組
                      </span>
                      <button data-act="tset" data-i={i} data-d="1" aria-label="多一組">
                        ＋
                      </button>
                    </div>
                    <button
                      className="rrb"
                      data-act="trr"
                      data-i={i}
                      aria-label="目標次數範圍，按一下更換"
                    >
                      {rr[0]}–{rr[1]} {unit(e)}
                    </button>
                  </div>
                </div>
                <button className="sm" data-act="tdel" data-i={i} aria-label="移除">
                  <Ic n="x" />
                </button>
              </div>
            )
          })
        ) : (
          <div className="empty">還沒有動作</div>
        )}
        {t.ex.length > 1 ? (
          <p className="mute" style={{ fontSize: 12.5, margin: 'var(--space-xs) 6px 0' }}>
            長按動作可以拖曳排序
          </p>
        ) : null}
        <button className="big ghost" data-act="tadd">
          <Ic n="plus" /> 新增動作
        </button>
      </>
    ),
    foot:
      UI.draft && UI.draft.id === t.id ? (
        <button
          className="big dark"
          style={{ width: '100%' }}
          data-act="tsave"
          disabled={!t.ex.length}
        >
          儲存範本
        </button>
      ) : (
        <>
          <button
            className="big dark"
            style={{ width: '100%' }}
            data-act="tstart"
            disabled={!t.ex.length}
          >
            開始訓練
          </button>
          <button className="big danger" style={{ width: '100%', marginTop: 6 }} data-act="tremove">
            刪除範本
          </button>
        </>
      ),
  }
}
