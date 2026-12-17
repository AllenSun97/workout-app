/* 個人資料＋帳號同步＋備份 */
import { S, render, toast } from '../core/state.js'
import { saveProfile } from '../core/storage.js'
import {
  SYNCMSG,
  bkAgo,
  bkCode,
  bkMark,
  bkOk,
  bkSetUrl,
  bkState,
  fbOn,
  fbState,
  restoreFrom,
} from '../core/sync.js'

const Err = ({ children }) => <span style={{ color: 'var(--s-low)' }}>{children}</span>
function FbSt() {
  const FBS = fbState()
  if (!fbOn()) return FBS.err ? <Err>{FBS.err}</Err> : null
  if (FBS.dirty && navigator.onLine === false)
    return '沒有網路，新的紀錄先存在這支手機，連上後自動上傳'
  if (FBS.err)
    return (
      <>
        <Err>同步失敗：{FBS.err}</Err>
        {FBS.dirty ? '，會自動再試' : ''}
        {FBS.last ? (
          <>
            <br />
            上次成功：{bkAgo(FBS.last)}
          </>
        ) : null}
      </>
    )
  if (FBS.dirty) return '有新的變更，馬上自動上傳'
  return FBS.last ? `上次同步：${bkAgo(FBS.last)}` : '已登入，還沒同步過'
}
function BkSt() {
  const BKS = bkState()
  if (!bkOk(BKS.url)) return '還沒設定'
  if (BKS.dirty && navigator.onLine === false)
    return '沒有網路，新的紀錄先存在這支手機，連上後自動上傳'
  if (BKS.err)
    return (
      <>
        <Err>同步失敗：{BKS.err}</Err>
        {BKS.dirty ? '，會自動再試' : ''}
        {BKS.last ? (
          <>
            <br />
            上次成功：{bkAgo(BKS.last)}
          </>
        ) : null}
      </>
    )
  if (BKS.dirty) return '有新的變更，馬上自動上傳'
  return BKS.last ? `上次同步：${bkAgo(BKS.last)}` : '已設定，還沒同步過'
}

/* 打字時不要每個字都重畫；停一下再存 */
const later = (k, ms, fn) => {
  clearTimeout(later[k])
  later[k] = setTimeout(fn, ms)
}

function FbSec() {
  const on = fbOn(),
    FBS = fbState()
  return (
    <>
      <div className="h2 bkh">
        <h2>帳號同步</h2>
      </div>
      <div className="card bk">
        <b>{on ? '已登入：' + (FBS.email || '') : '用 Email 登入，紀錄自動同步'}</b>
        <p className="mute">
          {on
            ? '紀錄會自動同步到你的帳號，換手機登入同一個帳號就能帶回來。每個人的紀錄分開存，別人看不到。'
            : '建立一個帳號，紀錄就會自動存到雲端，換手機、換瀏覽器登入同一個帳號就能帶回來。不用設定任何東西。每個人的紀錄分開存，別人看不到。'}
        </p>
        {on ? null : (
          <>
            <label className="fld">
              Email
              <input
                id="fbem"
                type="email"
                defaultValue={FBS.email || ''}
                placeholder="you@example.com"
                autoComplete="username"
                autoCapitalize="off"
                spellCheck="false"
                inputMode="email"
              />
            </label>
            <label className="fld">
              密碼（至少 6 個字）
              <input id="fbpw" type="password" placeholder="密碼" autoComplete="current-password" />
            </label>
          </>
        )}
        <p className="bkst" id="fbst">
          {SYNCMSG.fb || <FbSt />}
        </p>
        <div className="bkb">
          {on ? (
            <>
              <button className="big" data-act="fbnow">
                立即同步
              </button>
              <button className="big" data-act="fbout">
                登出
              </button>
            </>
          ) : (
            <>
              <button className="big pri" data-act="fblogin">
                登入
              </button>
              <button className="big" data-act="fbsignup">
                建立帳號
              </button>
            </>
          )}
        </div>
        {on ? null : (
          <button className="lnk" data-act="fbreset">
            忘記密碼
          </button>
        )}
      </div>
    </>
  )
}

let bkAdv = false
function importFile(ev) {
  const t = ev.target
  if (!t.files || !t.files[0]) return
  t.files[0].text().then(x => {
    let d
    try {
      d = JSON.parse(x)
    } catch (e) {
      toast('讀不懂這個檔案')
      return
    }
    const n = restoreFrom(d)
    if (n) bkMark()
    if (n || d.app === 'fitlog') toast(`已匯入，新增或更新 ${n} 筆紀錄`)
  })
  t.value = ''
}
function BkSec() {
  const BKS = bkState(),
    on = bkOk(BKS.url)
  return (
    <>
      <FbSec />
      <div className="h2 bkh">
        <h2>備份</h2>
      </div>
      <details
        className="card bk bkadv"
        id="bkadv"
        open={bkAdv}
        onToggle={e => {
          bkAdv = e.currentTarget.open
        }}
      >
        <summary>
          進階：Google Drive 備份<span className="mute">（額外一份，一般不用設定）</span>
        </summary>
        <b>Google Drive 自動同步</b>
        <p className="mute">
          設定一次後，每次存檔都會自動存進你的 Google Drive「健身紀錄備份」資料夾，打開 App
          時也會自動抓最新的紀錄，不用手動備份或還原。沒網路時先存在這支手機，連上後自動補傳。換手機時，在新手機貼上同一個網址，紀錄就會自動回來。
        </p>
        <p className="bkst" id="bkst">
          {SYNCMSG.bk || <BkSt />}
        </p>
        {on ? null : (
          <ol className="bksteps">
            <li>按「複製程式碼」。</li>
            <li>到 script.google.com 按「新專案」，刪掉原本的內容後貼上。</li>
            <li>
              按「部署 →
              新增部署作業」，類型選「網頁應用程式」，執行身分選「我」，存取權選「任何人」，按「部署」並允許存取。
            </li>
            <li>把產生的網址貼到下面。</li>
          </ol>
        )}
        {on ? null : (
          <div className="bkb">
            <button className="big pri" data-act="bkcode">
              複製程式碼
            </button>
          </div>
        )}
        <label className="fld">
          Apps Script 網址
          <input
            id="bkurl"
            defaultValue={BKS.url || ''}
            placeholder="https://script.google.com/macros/s/…/exec"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            inputMode="url"
            onChange={e => {
              const v = e.target.value.trim()
              later('bk', 500, () => bkSetUrl(v))
            }}
          />
        </label>
        {on ? (
          <div className="bkb">
            <button className="big" data-act="bknow">
              立即同步
            </button>
          </div>
        ) : null}
        <details className="bkd">
          <summary>{on ? 'Apps Script 程式碼（重新設定時用）' : '看程式碼'}</summary>
          <textarea readOnly rows="8" value={bkCode()} aria-label="Apps Script 程式碼" />
          {on ? (
            <button className="lnk" data-act="bkcode">
              複製程式碼
            </button>
          ) : null}
        </details>
      </details>
      <div className="card bk">
        <b>備份檔</b>
        <p className="mute">
          手動存一份檔案，或把 Claude 版、別台裝置的紀錄搬過來。要用 Drive
          裡較舊的備份，先下載那個檔案再按「匯入備份檔」。
        </p>
        <div className="bkb">
          <button className="big" data-act="bkexp">
            匯出備份檔
          </button>
          <button className="big" data-act="bkimp">
            匯入備份檔
          </button>
        </div>
        <input
          type="file"
          id="bkfile"
          accept=".json,application/json"
          hidden
          onChange={importFile}
        />
      </div>
    </>
  )
}

const Opt = ({ a }) => (
  <>
    <option value="">未填</option>
    {a.map(g => (
      <option key={g} value={g}>
        {g}
      </option>
    ))}
  </>
)
const setProf = (k, v, ms) => {
  S.profile[k] = v
  if (ms)
    later('p' + k, ms, () => {
      saveProfile()
      render()
    })
  else {
    saveProfile()
    render()
  }
}

export function shMe() {
  const p = S.profile
  return {
    title: '個人資料',
    page: true,
    body: (
      <>
        <label className="fld">
          體重（kg）
          <input
            id="mbw"
            inputMode="decimal"
            defaultValue={p.bw || ''}
            placeholder="例如 70"
            autoComplete="off"
            onChange={e => {
              const n = +e.target.value.replace(',', '.')
              setProf('bw', n > 0 ? Math.round(n * 10) / 10 : '', 600)
            }}
          />
        </label>
        <label className="fld">
          目標
          <select id="mgoal" value={p.goal || ''} onChange={e => setProf('goal', e.target.value)}>
            <Opt a={['增肌', '力量', '減脂', '健康與體能']} />
          </select>
        </label>
        <label className="fld">
          重訓年資
          <select id="myrs" value={p.yrs || ''} onChange={e => setProf('yrs', e.target.value)}>
            <Opt a={['未滿 1 年', '1–3 年', '3 年以上']} />
          </select>
        </label>
        <label className="fld">
          傷病或限制（選填）
          <input
            id="minj"
            defaultValue={p.inj || ''}
            placeholder="例如：右肩夾擠、下背曾受傷"
            autoComplete="off"
            onChange={e => setProf('inj', e.target.value.slice(0, 120), 600)}
          />
        </label>
        <p className="mute" style={{ fontSize: 12, margin: 'var(--space-l) 4px 0' }}>
          體重用來估算引體向上、雙槓撐體等徒手動作的負重。這些資料存在你的紀錄裡，只在你問教練時一起送給
          Claude。
        </p>
        <BkSec />
      </>
    ),
  }
}
