/* 動作筆記：從「⋯ → 筆記」打開，寫完按儲存。筆記跟著動作走，以後每次做這個動作都會顯示在動作圖片下面 */
import { S, ST, ask, closeGuards, closeSheet } from '../core/state.js'
import { exById } from '../core/lib.js'

export const noteOf = id => (S.profile.notes && S.profile.notes[id]) || ''

export function shNote(id) {
  const e = exById(id)
  return {
    title: '筆記',
    cur: 'note',
    noteId: id,
    body: (
      <label className="fld">
        {e ? e.n : '這個動作'}
        <textarea
          id="exnote"
          defaultValue={noteOf(id)}
          placeholder="例如：座椅調到第 4 格…"
          maxLength={500}
          autoComplete="off"
        />
        <small className="fldh">每次做這個動作都會顯示在圖片下面。清空再儲存就是刪除。</small>
      </label>
    ),
    foot: (
      <button className="big dark" style={{ width: '100%' }} data-act="notesave" data-id={id}>
        儲存
      </button>
    ),
  }
}

/* 打了字還沒儲存就關掉時先問一聲；按「儲存」後內容和存好的一樣，就直接關 */
let asking = false,
  leave = false
closeGuards.push(() => {
  if (leave) return (leave = false)
  const top = ST.length && ST[ST.length - 1]()
  if (!top || top.cur !== 'note') return false
  const t = document.getElementById('exnote')
  if (!t || t.value.trim() === noteOf(top.noteId)) return false
  if (!asking) {
    asking = true
    ask('放棄這次修改？', '筆記還沒儲存，離開後剛剛打的字會消失。', [
      ['繼續編輯', 'dark'],
      ['放棄修改', 'danger'],
    ]).then(c => {
      asking = false
      if (c === 1) {
        leave = true
        closeSheet()
      }
    })
  }
  return true
})
