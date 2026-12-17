import { Fragment } from 'react'
/* 範本：我的範本＋範例（固定公式） */
import { S, UI, render } from '../core/state.js'
import { PROG } from '../core/data.js'
import { ago, exById, nSets } from '../core/lib.js'
import { Ic, Nw, Thumb } from '../ui/bits.jsx'

export const PlansBtns = () => (
  <button className="ib" data-act="newtpl" aria-label="新增範本">
    <Ic n="plus" />
  </button>
)

const NW = { whiteSpace: 'nowrap' }
function TRow({ t }) {
  return (
    <button className="row" data-act="tpl" data-id={t.id}>
      <Thumb e={exById(t.ex[0]?.id)} />
      <div className="t">
        <b>{t.name}</b>
        <span>
          <Nw
            parts={[
              `${t.ex.length} 項運動`,
              `${nSets(t)} 組`,
              `約 ${Math.round(nSets(t) * 2.6 + 5)} 分`,
              t.last > 1e12 ? '上次 ' + ago(t.last) : '還沒用過',
            ]}
          />
        </span>
      </div>
      <Ic n="next" />
    </button>
  )
}

export default function Plans() {
  const q = (UI.tq || '').trim().toLowerCase()
  const list = S.profile.tpls.filter(
    t =>
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.ex.some(x => {
        const e = exById(x.id)
        return (e.n + ' ' + (e.en || '')).toLowerCase().includes(q)
      }),
  )
  const mine = list.filter(t => !t.sample)
  const groups = Object.keys(PROG)
    .map(k => [k, list.filter(t => t.sample && t.prog === k)])
    .filter(g => g[1].length)
  const other = list.filter(t => t.sample && !PROG[t.prog])
  return (
    <>
      <div className="top">
        <h1>範本</h1>
        <PlansBtns />
      </div>
      <div className="srch">
        <Ic n="search" />
        <input
          id="tq"
          placeholder="搜尋範本或動作…"
          aria-label="搜尋範本或動作"
          enterKeyHint="search"
          value={UI.tq || ''}
          autoComplete="off"
          onChange={e => {
            UI.tq = e.target.value
            render()
          }}
        />
      </div>
      <div className="h2">
        <h2>我的範本</h2>
      </div>
      {mine.length ? (
        <div className="list">
          {mine.map(t => (
            <TRow t={t} key={t.id} />
          ))}
        </div>
      ) : (
        <div className="empty">
          {q ? (
            '沒有符合的範本。'
          ) : (
            <>
              還沒有自己的範本。打開下面的範例，按<span style={NW}>「另存成我的範本」</span>
              ，或按右上角＋新增。
            </>
          )}
        </div>
      )}
      {groups.map(([k, ts]) => (
        <Fragment key={k}>
          <div className="h2" style={{ display: 'block' }}>
            <h2>
              {PROG[k][0]} <span className="pill s">範例</span>
            </h2>
            <p className="mute" style={{ margin: '2px 0 0', fontSize: 13 }}>
              {PROG[k][1]}
            </p>
          </div>
          <div className="list">
            {ts.map(t => (
              <TRow t={t} key={t.id} />
            ))}
          </div>
        </Fragment>
      ))}
      {other.length ? (
        <div className="list">
          {other.map(t => (
            <TRow t={t} key={t.id} />
          ))}
        </div>
      ) : null}
      {list.length ? null : <div className="empty">沒有符合的範本。</div>}
      <p className="sync">
        範例是固定的公式，不會被改動。打開範例按<span style={NW}>「另存成我的範本」</span>
        ，或在訓練紀錄裡按<span style={NW}>「存成範本」</span>，就會出現在
        <span style={NW}>「我的範本」</span>。
      </p>
    </>
  )
}
