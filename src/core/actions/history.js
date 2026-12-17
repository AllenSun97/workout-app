/* 按鈕動作：紀錄：看詳細、刪除、補登和編輯過去的訓練 */
import { S, ST, UI, ask, openSheet, render, renderSheet, replaceSheet, toast } from '../state.js'
import { shTpl } from '../../sheets/template.jsx'
import { shWorkout } from '../../sheets/workout-detail.jsx'
import { tplFromW } from '../workout.js'
import { RM, exById, moOf } from '../lib.js'
import { DEL, put, saveProfile } from '../storage.js'
import { pEdit, pNew, pSave, pSets, pStart, redoPR } from '../past.js'
import { openLib } from '../actions.js'
import { flush } from '../../ui/motion/springs.js'
import { accord, busySr, grow, lastSr, rowIn, rowOut } from '../../ui/motion/rows.js'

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
    grow('#sheets .scrim:not(.shg) .pexs', 0, () => {
      P.ex = t.ex.map(x => ({
        id: x.id,
        block: x.block || '',
        rr: x.rr,
        sets: pSets(x.id, isNaN(st) ? Date.now() : st, x.sets),
      }))
      renderSheet()
    })
  },
  pexdel: d => {
    const P = UI.P,
      y = P.ex[+d.i]
    rowOut(document.querySelector(`#sheets section.ex[data-dl="past"][data-di="${d.i}"]`), () => {
      const k = P.ex.indexOf(y)
      if (k < 0) return
      const [x] = P.ex.splice(k, 1)
      renderSheet()
      if (x) toast('已移除 ' + exById(x.id).n)
    })
  },
  ptog: d => {
    const x = UI.P.ex[+d.e]
    accord('past', d.e, () => {
      x.open = !x.open
      renderSheet()
    })
  },
  paddset: d => {
    const x = UI.P.ex[+d.e],
      l = x.sets[x.sets.length - 1] || { r: '', kg: '' }
    x.sets.push({ r: l.r, kg: l.kg })
    flush(renderSheet)
    rowIn(lastSr('past', d.e))
  },
  pdelset: d => {
    const x = UI.P.ex[+d.e]
    if (x.sets.length > 1) {
      const el = lastSr('past', d.e)
      x.sets.pop()
      rowOut(el, () => {
        if (el) el._done = 1
        if (!busySr()) renderSheet()
      })
    }
  },
  paddex: () => openLib('past'),
  day: d => {
    /* 舊的那天收起、新的那天展開（同一個月就只換內容），再把它捲進畫面 */
    const o = document.querySelector('#main .dayp:not(:empty)'),
      m0 = o ? +o.dataset.m : -1,
      m1 = d.k ? moOf(d.k) : -1,
      set = () => {
        UI.day = d.k || null
        render()
      }
    const g = m => f => () => grow(`#main .dayp[data-m="${m}"]`, 0, f)
    let f = set
    if (m1 >= 0 && m1 !== m0) f = g(m1)(f)
    if (m0 >= 0) f = g(m0)(f)
    const oh = o && m0 > m1 ? o.offsetHeight : 0
    flush(f)
    const p = d.k && document.querySelector(`#main .dayp[data-m="${m1}"]`)
    if (!p) return
    /* 收起的那天在上面時，動畫中它還佔著高度，要先扣掉 */
    const r = p.getBoundingClientRect(),
      top = r.top - oh,
      want =
        top +
        p.scrollHeight +
        (document.body.classList.contains('hasmini') ? 250 : 170) -
        innerHeight
    const mo = document.querySelector(`#main .mo[data-mo="${m1}"]`),
      mt = mo ? mo.getBoundingClientRect().top - oh - 64 : top - 110
    if (want > 0) scrollBy({ top: Math.min(want, mt), behavior: RM() ? 'auto' : 'smooth' })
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
