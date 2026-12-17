/* 按鈕動作：範本：開啟、新增、改組數次數、開始、另存 */
import { FMS, RM, flush } from '../../ui/motion/springs.js'
import { NUDGE } from '../../ui/motion/odo.jsx'
import { rowOut } from '../../ui/motion/rows.js'
import {
  S,
  ST,
  UI,
  ask,
  closeGuards,
  closeSheet,
  openSheet,
  render,
  subscribe,
  toast,
} from '../state.js'
import { shTpl } from '../../sheets/template.jsx'
import { start } from '../workout.js'
import { exById, mkSets, nextRR, rrFor, uid } from '../lib.js'
import { saveActive, saveProfile } from '../storage.js'
import { clone, esc } from '../data.js'
import { openLib, curTpl } from '../actions.js'

export const templatesActions = {
  tpl: d => openSheet(() => shTpl(d.id)),
  /* 右上角＋：先開一份空白草稿，選完動作按「儲存範本」才真的存起來；沒存就關掉就沒有 */
  newtpl: () => {
    const id = uid('t')
    UI.draft = { id, name: '新範本', last: 0, ex: [] }
    openSheet(() => shTpl(id))
  },
  tsave: () => {
    const t = UI.draft
    if (!t || !t.ex.length) return
    UI.draft = null
    S.profile.tpls.unshift(t)
    saveProfile()
    render()
    toast('已儲存範本')
  },
  tset: d => {
    const t = curTpl(),
      x = t.ex[+d.i]
    if (t.sample) return
    const n0 = x.sets.length
    if (+d.d > 0) {
      const l = x.sets[x.sets.length - 1] || { r: 10, kg: '' }
      x.sets.push({ r: l.r, kg: l.kg })
    } else if (x.sets.length > 1) x.sets.pop()
    const n1 = x.sets.length
    saveProfile()
    flush(render)
    /* skill「Number Stepper」：組數用滾輪數字換（Odo），整組 −／＋ 往同方向輕推一下 */
    const st = document.querySelector(`.trow[data-dl="tpl"][data-di="${+d.i}"] .step`)
    if (n1 !== n0 && st && !RM() && st.animate) {
      const k = NUDGE(n1 > n0 ? 1 : -1)
      st.animate(k, { duration: FMS(k), easing: 'linear' })
    }
  },
  tdel: d => {
    const t = curTpl()
    if (t.sample) return
    const y = t.ex[+d.i]
    rowOut(document.querySelector(`.trow[data-dl="tpl"][data-di="${d.i}"]`), () => {
      const k = t.ex.indexOf(y)
      if (k < 0) return
      t.ex.splice(k, 1)
      saveProfile()
      render()
    })
  },
  trr: d => {
    const t = curTpl()
    if (t.sample) return
    const x = t.ex[+d.i],
      e = exById(x.id)
    x.rr = nextRR(e, x.rr || rrFor(e, x.sets[0] && x.sets[0].r))
    saveProfile()
    render()
  },
  rrcyc: d => {
    const x = S.active.ex[+d.e],
      e = exById(x.id)
    x.rr = nextRR(e, x.rr || rrFor(e, 10))
    const f = mkSets(
        x.id,
        x.sets.map(z => ({ r: z.pr, kg: z.pk })),
        x.rr,
      ),
      [lo, hi] = x.rr
    x.sets.forEach((z, j) => {
      if (z.done || z.r !== '' || (z.kg !== '' && !z.kp)) return
      const n = f[j] || f[f.length - 1]
      let r = +n.pr || lo
      z.pr = Math.min(hi, Math.max(lo, r))
      z.pk = n.pk
      z.kg = n.pk
      if (n.pk !== '') z.kp = 1
      else delete z.kp
    })
    saveActive()
    render()
  },
  tadd: () => {
    if (curTpl().sample) return
    openLib('tpl', curTpl().id)
  },
  tstart: () => {
    const t = curTpl()
    start(t.name, t.ex, t.id)
  },
  tcopy: () => {
    const t = curTpl()
    const c = clone(t)
    c.id = uid('t')
    c.sample = false
    delete c.prog
    c.last = 0
    c.name = t.name + '（我的）'
    S.profile.tpls.unshift(c)
    saveProfile()
    ST[ST.length - 1] = () => shTpl(c.id)
    render()
    toast('已另存到「我的範本」，可以開始修改')
  },
  tremove: async () => {
    const t = curTpl()
    if (!t || t.sample) return
    if (
      (await ask('刪除範本？', `「${esc(t.name)}」會被刪除，過去的紀錄不受影響。`, [
        ['刪除', 'danger'],
        ['取消'],
      ])) !== 0
    )
      return
    S.profile.tpls = S.profile.tpls.filter(x => x !== t)
    saveProfile()
    ST.length = 0
    render()
    toast('已刪除範本')
  },
}

/* 草稿的範本頁被關掉（沒按儲存）就丟掉 */
subscribe(() => {
  const d = UI.draft
  if (d && !ST.some(f => f().cur === d.id)) UI.draft = null
})

/* 新範本還沒儲存、而且已經有內容時，關掉前先問 */
let asking = false
closeGuards.push(() => {
  const d = UI.draft
  if (!d || !(d.ex.length || d.name !== '新範本')) return false
  const top = ST.length && ST[ST.length - 1]()
  if (!top || top.cur !== d.id) return false
  if (!asking) {
    asking = true
    ask('放棄這份範本？', '還沒儲存，離開後這份範本會消失。', [
      ['繼續編輯', 'dark'],
      ['放棄範本', 'danger'],
    ]).then(c => {
      asking = false
      if (c === 1) {
        UI.draft = null
        closeSheet()
      }
    })
  }
  return true
})
