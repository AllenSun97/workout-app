/* 動作筆記：從「⋯ → 筆記」打開，寫完按儲存。筆記跟著動作走，以後每次做這個動作都會顯示在動作圖片下面 */
import { useEffect, useRef, useState } from 'react'
import { S, ST, ask, closeGuards, closeSheet, toast } from '../core/state.js'
import { exById } from '../core/lib.js'
import { saveProfile } from '../core/storage.js'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from '@/components/liquid-glass/glass-button-group'
import { followGlass } from '@/components/liquid-glass/glass-layer'
import { Ic } from '../ui/bits.jsx'

export const noteOf = id => (S.profile.notes && S.profile.notes[id]) || ''

/* 刪除鈕（12/20 Allen）：紅底白色垃圾桶的 Liquid Glass 按鈕。
   按一下，旁邊長出「DELETE?」、按鈕跟著變寬；這時再按一下就直接刪。
   3 秒沒再按、或點了別的地方，就縮回垃圾桶。還沒存過筆記時變淡、按不了 */
const ARM_MS = 3000
function NoteDel({ id }) {
  const [armed, setArmed] = useState(false)
  const root = useRef(null)
  const has = !!noteOf(id)
  const arm = on => {
    setArmed(on)
    if (root.current) followGlass(root.current)
  }
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => arm(false), ARM_MS)
    const away = e => root.current && !root.current.contains(e.target) && arm(false)
    document.addEventListener('pointerdown', away, true)
    return () => {
      clearTimeout(t)
      document.removeEventListener('pointerdown', away, true)
    }
  }, [armed])
  const since = useRef(0)
  const press = () => {
    if (!noteOf(id)) return
    if (!armed) {
      since.current = Date.now()
      return arm(true)
    }
    /* 連點太快（DELETE? 還沒長出來）不算第二下 */
    if (Date.now() - since.current < 400) return
    delete S.profile.notes[id]
    saveProfile()
    const t = document.getElementById('exnote')
    if (t) t.value = ''
    closeSheet()
    toast('已刪除筆記')
  }
  return (
    <div ref={root} className="notedelw">
      <GlassButtonGroup
        size="lg"
        aria-label="刪除筆記"
        className="notedel bg-red-600 text-white"
        disabled={!has}
      >
        <GlassButtonGroupItem
          reveal="DELETE?"
          aria-label={armed ? '再按一次刪除筆記' : '刪除筆記'}
          disabled={!has}
          aria-disabled={!has || undefined}
          onClick={press}
          style={{ '--glass-open': armed ? 1 : 0 }}
        >
          <Ic n="trash" />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  )
}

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
        <small className="fldh">每次做這個動作都會顯示在圖片下面。</small>
      </label>
    ),
    foot: (
      <div className="notef">
        <button className="big dark" data-act="notesave" data-id={id}>
          儲存
        </button>
        <NoteDel id={id} />
      </div>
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
    ask('放棄這次修改？', '筆記還沒儲存，剛剛打的字會消失。', [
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
