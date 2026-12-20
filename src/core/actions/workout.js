/* 按鈕動作：訓練中：開始、打勾、加減組、休息計時、加動作 */
import { S, UI, ask, closeSheet, render, toast, wheelPick } from '../state.js'
import { noteOf } from '../../sheets/note.jsx'
import { check, finish, start } from '../workout.js'
import { fmtD, reTarget } from '../lib.js'
import { saveActive, saveProfile } from '../storage.js'
import { planRest } from '../data.js'
import { openLib } from '../actions.js'
import { navigate } from '../nav.js'
import { flush } from '../../ui/motion/springs.js'
import { accord, busySr, lastSr, rowIn, rowOut } from '../../ui/motion/rows.js'

export const workoutActions = {
  /* 儲存動作筆記：清空就刪除 */
  notesave: d => {
    const t = document.getElementById('exnote'),
      v = t ? t.value.trim() : ''
    const n = (S.profile.notes = S.profile.notes || {}),
      had = n[d.id] || ''
    if (had !== v) {
      if (v) n[d.id] = v
      else delete n[d.id]
      saveProfile()
    }
    closeSheet()
    if (v) toast('已儲存筆記')
    else if (had) toast('已刪除筆記')
  },
  /* 刪除動作筆記：先問一次 */
  notedel: async d => {
    if (!noteOf(d.id)) return
    if (
      (await ask('刪除這則筆記？', '刪除後就不會再顯示在這個動作下面。', [
        ['刪除', 'danger'],
        ['取消'],
      ])) !== 0
    )
      return
    delete S.profile.notes[d.id]
    saveProfile()
    const t = document.getElementById('exnote')
    if (t) t.value = ''
    closeSheet()
    toast('已刪除筆記')
  },
  blank: () => start('自由訓練 ' + fmtD(Date.now()), [], null),
  toggle: d => {
    const x = S.active.ex[+d.e]
    accord('act', d.e, () => {
      x.open = !x.open
      saveActive()
      render()
    })
  },
  check: d => check(+d.e, +d.s),
  addset: d => {
    const x = S.active.ex[+d.e],
      l = x.sets[x.sets.length - 1] || {}
    {
      const k = l.kg || l.pk || ''
      x.sets.push(
        Object.assign(
          { r: '', kg: k, pr: l.r || l.pr || '', pk: k, done: false, at: 0, rest: null },
          k !== '' ? { kp: 1 } : {},
        ),
      )
    }
    saveActive()
    flush(render)
    rowIn(lastSr('act', d.e))
  },
  delset: d => {
    const x = S.active.ex[+d.e]
    if (x.sets.length > 1) {
      const el = lastSr('act', d.e)
      x.sets.pop()
      saveActive()
      rowOut(el, () => {
        if (el) el._done = 1
        if (!busySr()) render()
      })
    }
  },
  restcell: async d => {
    const a = S.active,
      i = +d.e,
      j = +d.s,
      x = a.ex[i],
      s = x.sets[j],
      r = a.rest,
      isR = r && r.i === i && r.j === j
    if (s.done) {
      const v = await wheelPick(s.rest != null ? s.rest : planRest(x, s), UI.anc)
      if (v == null || !S.active) return
      s.rest = v
      saveActive()
      render()
      return
    }
    const v = await wheelPick(isR ? r.target : planRest(x, s), UI.anc)
    if (v == null || !S.active) return
    for (let k = j; k < x.sets.length; k++) if (!x.sets[k].done) x.sets[k].rt = v
    x.rest = v
    const R = S.active.rest
    if (R && R.i === i && R.j >= j) reTarget(R, v)
    saveActive()
    render()
  },
  addex: () => openLib('w'),
  wdown: () => {
    /* 回到進來之前的那一頁（訓練、紀錄、範本…），沒有就回訓練首頁；走 navigate 才不會被返回手勢的記錄機制擋住 */
    navigate(UI.wfrom && UI.wfrom !== 'workout' ? UI.wfrom : 'train')
  },
  finish,
  again: d => {
    const w = S.workouts.find(w => w.id === d.id)
    if (w) start(w.name, w.ex, w.tpl)
  },
}
