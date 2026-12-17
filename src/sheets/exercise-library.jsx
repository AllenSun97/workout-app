/* 運動資料庫：搜尋、依部位／肌群／器材篩選、挑選動作加進訓練或範本 */
import { UI, render } from '../core/state.js'
import { EQ, M, MK, PART, srchN, srchT } from '../core/data.js'
import { allEx, musc } from '../core/lib.js'
import { shTop } from '../core/actions.js'
import { Ic, Thumb } from '../ui/bits.jsx'

function lq(e) {
  if (e.nativeEvent && e.nativeEvent.isComposing) return
  UI.L.q = e.target.value
  render()
  shTop()
}
const Chip = ({ on, act, v, children }) => (
  <button className={on ? 'on' : undefined} data-act={act} data-v={v}>
    {children}
  </button>
)
export function shLib() {
  const L = UI.L
  if (L.create)
    return {
      title: '自訂動作',
      left: (
        <button className="ib" data-act="libback" aria-label="返回">
          <Ic n="back" />
        </button>
      ),
      body: (
        <>
          <label className="fld">
            動作名稱
            <input
              id="cname"
              defaultValue={L.cn || ''}
              placeholder="例如：Smith Machine Squat"
              onChange={e => {
                L.cn = e.target.value
              }}
            />
          </label>
          <label className="fld">
            主要肌群
            <select
              id="cmus"
              value={L.cm || MK[0]}
              onChange={e => {
                L.cm = e.target.value
                render()
              }}
            >
              {MK.map(k => (
                <option value={k} key={k}>
                  {M[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="fld">
            器材
            <select
              id="ceq"
              value={L.ce || Object.keys(EQ)[0]}
              onChange={e => {
                L.ce = e.target.value
                render()
              }}
            >
              {Object.keys(EQ).map(k => (
                <option value={k} key={k}>
                  {EQ[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="fld">
            類型
            <select
              id="ck"
              value={L.ck || 'c'}
              onChange={e => {
                L.ck = e.target.value
                render()
              }}
            >
              {[
                ['c', '複合動作（多關節，例如推舉、划船）'],
                ['i', '孤立動作（單關節，例如彎舉）'],
                ['a', '核心'],
              ].map(([k, t]) => (
                <option value={k} key={k}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </>
      ),
      foot: (
        <button className="big dark" style={{ width: '100%' }} data-act="cmake">
          建立並選取
        </button>
      ),
    }
  const q = L.q.trim().toLowerCase(),
    qs = q.split(/\s+/).map(srchN).filter(Boolean),
    pt = PART[L.pt]
  const list = allEx()
    .filter(
      e =>
        (L.m ? e.p.includes(L.m) || e.s.includes(L.m) : !pt || e.p.some(m => pt[1].includes(m))) &&
        (!L.eq || e.eq === L.eq) &&
        (!qs.length || (h => qs.every(t => h.includes(t)))(srchT(e))),
    )
    .sort((a, b) => (L.m ? b.p.includes(L.m) - a.p.includes(L.m) : 0) || a.n.localeCompare(b.n))
  return {
    title: '運動資料庫',
    right: (
      <button className="ib" data-act="libnew" aria-label="自訂動作">
        <Ic n="plus" />
      </button>
    ),
    body: (
      <>
        <div className="srch">
          <Ic n="search" />
          <input
            id="lq"
            placeholder="搜尋動作、肌群或器材（中英文都可以）…"
            aria-label="搜尋動作"
            enterKeyHint="search"
            defaultValue={L.q}
            autoComplete="off"
            onChange={lq}
            onCompositionEnd={lq}
          />
        </div>
        <div className="chips">
          <Chip on={!L.pt} act="lpt" v="">
            所有部位
          </Chip>
          {Object.keys(PART).map(k => (
            <Chip key={k} on={L.pt === k} act="lpt" v={k}>
              {PART[k][0]}
            </Chip>
          ))}
        </div>
        {pt ? (
          <div className="chips" style={{ paddingTop: 2 }}>
            <Chip on={!L.m} act="lm" v="">
              全部{pt[0]}
            </Chip>
            {pt[1]
              .filter(k => M[k])
              .map(k => (
                <Chip key={k} on={L.m === k} act="lm" v={k}>
                  {M[k]}
                </Chip>
              ))}
          </div>
        ) : null}
        <div className="chips" style={{ paddingTop: 2 }}>
          <Chip on={!L.eq} act="leq" v="">
            所有器材
          </Chip>
          {Object.keys(EQ).map(k => (
            <Chip key={k} on={L.eq === k} act="leq" v={k}>
              {EQ[k]}
            </Chip>
          ))}
        </div>
        <p className="lcnt">{list.length} 個動作</p>
        <div className="plist">
          {list.map(e => {
            const on = L.sel.includes(e.id),
              ms = musc(e).split('、')
            return (
              <div className={'pick ' + (on ? 'on' : '')} key={e.id}>
                <button
                  className="tb"
                  data-act="exinfo"
                  data-id={e.id}
                  aria-label={`${e.n} 動作說明`}
                >
                  <Thumb e={e} />
                  <span className="zm">
                    <Ic n="search" />
                  </span>
                </button>
                <button className="pk" data-act="lpick" data-id={e.id} aria-pressed={on}>
                  <div className="t">
                    <b>{e.n}</b>
                    <span>
                      {ms.map((m, i) => (
                        <em className="nw" key={i}>
                          {m}
                          {i < ms.length - 1 ? '、' : ' ·'}
                        </em>
                      ))}{' '}
                      <em className="nw">{EQ[e.eq]}</em>
                    </span>
                  </div>
                  <span className="rad">{on ? <Ic n="check" /> : null}</span>
                </button>
              </div>
            )
          })}
        </div>
        {list.length ? null : <div className="empty">找不到，按右上角＋自訂一個。</div>}
      </>
    ),
    foot: (
      <button
        className="big dark"
        style={{ width: '100%' }}
        data-act="ladd"
        disabled={!L.sel.length}
      >
        {L.mode === 'swap'
          ? '換成這個動作'
          : L.mode === 'ntpl'
            ? `儲存範本（${L.sel.length}）`
            : `加入運動項目（${L.sel.length}）`}
      </button>
    ),
  }
}
