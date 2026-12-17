/* 按鈕動作：運動資料庫和動作說明：篩選、挑選、自訂動作 */
import { S, UI, afterRender, closeSheet, openSheet, render, renderSheet, toast } from '../state.js'
import { FMS, SPR, flush } from '../../ui/motion/springs.js'
import { accordMany, rowIn } from '../../ui/motion/rows.js'
import { drawCk } from '../../ui/motion/check.js'
import { $, RM, exById, lastOf, newEx, uid } from '../lib.js'
import { saveActive, saveProfile } from '../storage.js'
import { pSets, pStart } from '../past.js'
import { PART } from '../data.js'
import { shEx, shMus, shSrc } from '../../sheets/info.jsx'
import { shTpl } from '../../sheets/template.jsx'
import { doseR } from '../analysis.js'
import { shTop } from '../actions.js'

export const libraryActions = {
  exinfo: d => openSheet(() => shEx(d.id)),
  mus: d => openSheet(() => shMus(d.m)),
  bm: d => {
    if ((UI.bm || 'vol') === d.v) return
    UI.bm = d.v
    render()
  },
  src: () => openSheet(shSrc),
  lpt: d => {
    UI.L.pt = UI.L.pt === d.v ? '' : d.v
    UI.L.m = ''
    renderSheet()
    shTop()
  },
  lm: d => {
    UI.L.m = d.v
    renderSheet()
    shTop()
  },
  leq: d => {
    UI.L.eq = d.v
    renderSheet()
    shTop()
  },
  lpick: d => {
    const L = UI.L
    if (L.mode === 'swap') L.sel = [d.id]
    else {
      const k = L.sel.indexOf(d.id)
      k < 0 ? L.sel.push(d.id) : L.sel.splice(k, 1)
    }
    flush(renderSheet)
    /* skill「Checkbox List」＋ pop：圓圈用 pop 彈簧彈出，勾勾一筆畫出來 */
    const r = document.querySelector(
      `#sheets .scrim:not(.shg) .pk[data-id="${CSS.escape(d.id)}"][aria-pressed="true"] .rad`,
    )
    if (r && r.firstElementChild && !RM()) {
      const P = SPR(520, 16, 0.4, 1)
      r.firstElementChild.animate(
        P.map((v, i) => ({ scale: v.toFixed(3), opacity: Math.min(1, i / 4) })),
        { duration: FMS(P), easing: 'linear' },
      )
      drawCk(r.firstElementChild, 280)
    }
  },
  libnew: () => {
    Object.assign(UI.L, {
      create: true,
      cn: UI.L.q,
      cm: UI.L.m || (PART[UI.L.pt] || PART.chest)[1][0],
      ce: 'db',
    })
    renderSheet()
  },
  libback: () => {
    UI.L.create = false
    renderSheet()
  },
  cmake: () => {
    const L = UI.L,
      n = ($('#cname').value || '').trim()
    if (!n) {
      toast('請輸入名稱')
      return
    }
    const e = {
      id: uid('c'),
      n,
      eq: $('#ceq').value,
      p: [$('#cmus').value],
      s: [],
      k: $('#ck').value || 'c',
    }
    S.profile.custom.push(e)
    saveProfile()
    L.create = false
    L.q = ''
    if (L.mode === 'swap') L.sel = [e.id]
    else L.sel.push(e.id)
    renderSheet()
  },
  ladd: () => {
    const L = UI.L
    if (!L.sel.length) return
    if (L.mode === 'past') {
      const P = UI.P
      if (P) {
        const st = pStart(P)
        L.sel.forEach(id =>
          P.ex.push({ id, block: '', open: true, sets: pSets(id, isNaN(st) ? Date.now() : st) }),
        )
      }
      const k = L.sel.length
      closeSheet()
      if (k)
        afterRender(() => {
          const s = document.querySelectorAll('#sheets .ex'),
            n = s[s.length - k]
          n && n.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' })
        })
      return
    }
    if (L.mode === 'tpl' || L.mode === 'ntpl') {
      const mk = (id, b) => {
        const p = lastOf(id),
          e = exById(id),
          rr = doseR(e),
          r = e.u === 's' ? rr[0] : rr[1]
        return {
          id,
          block: b,
          sets: p
            ? p.sets.map(s => ({ r: s.r, kg: s.kg }))
            : [
                { r, kg: '' },
                { r, kg: '' },
                { r, kg: '' },
              ],
        }
      }
      if (L.mode === 'ntpl') {
        /* 範本頁右上角＋：選完動作按「儲存」才建立範本，之後可以在範本頁改名字 */
        const t = { id: uid('t'), name: '新範本', last: 0, ex: L.sel.map(id => mk(id, '')) }
        S.profile.tpls.unshift(t)
        saveProfile()
        closeSheet()
        render()
        openSheet(() => shTpl(t.id))
        toast('已儲存範本，可以改名字')
        return
      }
      const t = S.profile.tpls.find(t => t.id === L.target)
      if (t && !t.sample) {
        const b = t.ex.length ? t.ex[t.ex.length - 1].block : ''
        L.sel.forEach(id => t.ex.push(mk(id, b)))
        t.sample = false
        saveProfile()
      }
      closeSheet()
      render()
      return
    }
    const a = S.active
    if (!a) {
      closeSheet()
      return
    }
    if (L.mode === 'swap') {
      const x = a.ex[L.target]
      a.ex[L.target] = newEx(L.sel[0], x.block, null, null, true)
    } else {
      /* 原本展開的卡片收起來，新動作從 0 長出來並捲到畫面中間 */
      const op = a.ex.map((x, k) => (x.open ? k : -1)).filter(k => k >= 0),
        k0 = a.ex.length
      closeSheet()
      accordMany('act', op, () => {
        a.ex.forEach(x => (x.open = false))
        const b = a.ex.length ? a.ex[a.ex.length - 1].block : ''
        L.sel.forEach((id, k) => a.ex.push(newEx(id, b, null, null, k === 0)))
        saveActive(true)
        render()
      })
      setTimeout(() => {
        const n = document.querySelectorAll('section.ex[data-dl="act"]')[k0]
        if (!n) return
        rowIn(n, 420)
        n.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' })
      }, 60)
      return
    }
    saveActive(true)
    closeSheet()
    afterRender(() => {
      const n = document.querySelectorAll('section.ex[data-dl="act"]')[L.target]
      n && n.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' })
    })
  },
}
