/* 編輯類的表單：補登、紀錄、範本、運動資料庫 */
import { S, UI, render } from '../core/state.js'
import { EQ, M, MK, PART, PROG, srchN, srchT } from '../core/data.js'
import {
  BWC,
  allEx,
  exById,
  fmtD,
  fmtKg,
  fmtSet,
  fmtVol,
  isoD,
  musc,
  nSets,
  numIn,
  rrFor,
  tplsUsed,
  unit,
  vol,
} from '../core/lib.js'
import { saveProfile } from '../core/storage.js'
import { pPrev, pStart, pSum } from '../core/past.js'
import { shTop } from '../core/actions.js'
import { Ic, Nw, Thumb } from '../ui/bits.jsx'
import { oid } from '../ui/hooks.js'

const later = (k, ms, fn) => {
  clearTimeout(later[k])
  later[k] = setTimeout(fn, ms)
}
const Info = ({ e, id, style }) => (
  <button
    className="tb"
    style={style}
    data-act="exinfo"
    data-id={id}
    aria-label={`${e.n} 動作說明`}
  >
    <Thumb e={e} />
  </button>
)

/* 補登／編輯過去的訓練 */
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
          <Info e={e} id={x.id} style={{ borderRadius: 16 }} />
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
              <Info e={e} id={x.id} />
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

const NW = { whiteSpace: 'nowrap' }
export function shTpl(id) {
  const t = S.profile.tpls.find(t => t.id === id)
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
                <Info e={e} id={x.id} />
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
                <Info e={e} id={x.id} />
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
                        <i className="odo">{x.sets.length}</i> 組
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
    foot: (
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

/* 運動資料庫：搜尋、部位、器材，可多選 */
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
            placeholder="搜尋動作、肌群或器材（中英文都可以）"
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
        {L.mode === 'swap' ? '換成這個動作' : `加入運動項目（${L.sel.length}）`}
      </button>
    ),
  }
}
