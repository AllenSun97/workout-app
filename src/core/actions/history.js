/* 按鈕動作：紀錄：看詳細、刪除、補登和編輯過去的訓練 */
import {
  S,
  ST,
  UI,
  afterRender,
  ask,
  openSheet,
  render,
  renderSheet,
  replaceSheet,
  toast,
} from '../state.js'
import { shTpl } from '../../sheets/template.jsx'
import { shWorkout } from '../../sheets/workout-detail.jsx'
import { tplFromW } from '../workout.js'
import { RM, exById, moOf } from '../lib.js'
import { DEL, put, saveProfile } from '../storage.js'
import { pEdit, pNew, pSave, pSets, pStart, redoPR } from '../past.js'
import { openLib } from '../actions.js'

export const historyActions = {
  wdetail: d => openSheet(() => shWorkout(d.id)),
  pnew: d => pNew(d.k),
  pedit: d => pEdit(d.id),
  psave: () => pSave(),
  ptpl: async d => {
    const P = UI.P,
      t = S.profile.tpls.find(t => t.id === d.id)
    if (!t) return
    if (
      P.ex.length &&
      P.tpl !== t.id &&
      (await ask('換成這個範本？', '目前填的動作會被取代。', [['取代', 'dark'], ['取消']])) !== 0
    )
      return
    const st = pStart(P)
    P.tpl = t.id
    if (!P.name || P.name === P.an) {
      P.name = t.name
      P.an = t.name
      P.nk = (P.nk || 0) + 1
    }
    P.ex = t.ex.map(x => ({
      id: x.id,
      block: x.block || '',
      rr: x.rr,
      sets: pSets(x.id, isNaN(st) ? Date.now() : st, x.sets),
    }))
    renderSheet()
  },
  pexdel: d => {
    const P = UI.P,
      [x] = P.ex.splice(+d.i, 1)
    renderSheet()
    if (x) toast('已移除 ' + exById(x.id).n)
  },
  ptog: d => {
    const x = UI.P.ex[+d.e]
    x.open = !x.open
    renderSheet()
  },
  paddset: d => {
    const x = UI.P.ex[+d.e],
      l = x.sets[x.sets.length - 1] || { r: '', kg: '' }
    x.sets.push({ r: l.r, kg: l.kg })
    renderSheet()
  },
  pdelset: d => {
    const x = UI.P.ex[+d.e]
    if (x.sets.length > 1) {
      x.sets.pop()
      renderSheet()
    }
  },
  paddex: () => openLib('past'),
  day: d => {
    UI.day = d.k || null
    const m1 = d.k ? moOf(d.k) : -1
    afterRender(() => {
      const p = d.k && document.querySelector(`#main .dayp[data-m="${m1}"]`)
      if (!p) return
      const r = p.getBoundingClientRect(),
        want =
          r.top +
          p.scrollHeight +
          (document.body.classList.contains('hasmini') ? 250 : 170) -
          innerHeight
      const mo = document.querySelector(`#main .mo[data-mo="${m1}"]`),
        mt = mo ? mo.getBoundingClientRect().top - 64 : r.top - 110
      if (want > 0) scrollBy({ top: Math.min(want, mt), behavior: RM() ? 'auto' : 'smooth' })
    })
  },
  w2t: d => {
    const w = S.workouts.find(w => w.id === d.id)
    if (!w) return
    const t = tplFromW(w)
    toast('已存成範本')
    replaceSheet(() => shTpl(t.id))
  },
  delw: async d => {
    if ((await ask('刪除這筆紀錄？', '刪除後無法復原。', [['刪除', 'danger'], ['取消']])) !== 0)
      return
    const dw = S.workouts.find(w => w.id === d.id)
    S.workouts = S.workouts.filter(w => w.id !== d.id)
    if (dw)
      redoPR(
        dw.ex.map(x => x.id),
        dw.start,
      )
    ;(S.profile.del = S.profile.del || []).push(d.id)
    saveProfile()
    put(d.id, DEL)
    ST.length = 0
    render()
    toast('已刪除')
  },
}
