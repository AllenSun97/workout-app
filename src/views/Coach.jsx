/* 教練：用 Claude 依紀錄回答（只在 Claude 裡打開時能用） */
import { S, UI, render } from '../core/state.js'
import { QS, chat, coachAsk, sample } from '../core/coach.js'
import { Ic } from '../ui/bits.jsx'

export const CoachBtns = () => (
  <>
    <button className="ib" data-act="me" aria-label="個人資料">
      <Ic n="user" />
    </button>
    {chat().length ? (
      <button className="ib" data-act="chatclr" aria-label="清除對話">
        <Ic n="trash" />
      </button>
    ) : null}
  </>
)

export default function Coach() {
  const CHAT = chat(),
    n = CHAT.length,
    SAMPLE = sample(),
    on = SAMPLE && !UI.denied
  return (
    <>
      <div className="top">
        <h1>教練</h1>
        <CoachBtns />
      </div>
      <p className="lead">我會看你的訓練紀錄回答，問什麼都可以。</p>
      {!S.profile.bw || !S.profile.goal ? (
        <button className="card nudge" data-act="me">
          <Ic n="user" />
          <span>先填體重和目標，建議會更準</span>
          <Ic n="next" />
        </button>
      ) : null}
      <div className="chat" aria-live="polite">
        {CHAT.map((m, i) => (
          <div
            key={i}
            className={`msg ${m.r}${m.err ? ' err' : ''}${UI.busy && i === n - 1 ? ' live' : ''}`}
          >
            {m.t}
          </div>
        ))}
      </div>
      {SAMPLE === undefined ? (
        <div className="empty">連線中…</div>
      ) : !on ? (
        <div className="empty">
          {UI.denied
            ? '教練問答已關閉。重新整理頁面可以再次允許。'
            : '教練問答要在 Claude 裡打開這個頁面才能用。'}
        </div>
      ) : (
        <>
          <div className={'qs ' + (n ? 'qr' : '')}>
            {QS.map((q, i) => (
              <button key={i} data-act="cq" data-i={i} disabled={!!UI.busy}>
                {q}
              </button>
            ))}
          </div>
          <div className="comp glass">
            <textarea
              id="cin"
              rows="1"
              placeholder="問教練…"
              aria-label="輸入問題"
              enterKeyHint="send"
              value={UI.cq || ''}
              onChange={e => {
                UI.cq = e.target.value
                render()
              }}
              onKeyDown={e => {
                if (
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  coachAsk(e.target.value)
                }
              }}
            />
            <button data-act="csend" aria-label="送出" disabled={!!UI.busy}>
              <Ic n="send" />
            </button>
          </div>
        </>
      )}
      <p className="sync">
        回答由 Claude 依你的紀錄產生，只供參考，不能取代醫師或物理治療師。
        <br />
        <button className="lnk" data-act="src">
          資料來源
        </button>
      </p>
    </>
  )
}
