import {
  S,
  ST,
  UI,
  afterRender,
  ask,
  closeSheet,
  openSheet,
  render,
  renderSheet,
  replaceSheet,
  toast,
  wheelPick,
} from './state.js'
import { shLib } from '../sheets/exercise-library.jsx'
import { shTpl } from '../sheets/template.jsx'
import { shWorkout } from '../sheets/workout-detail.jsx'
import { check, finish, keepRest, start, tplFromW } from './workout.js'
import {
  $,
  RM,
  byLast,
  exById,
  fmtD,
  lastOf,
  mkSets,
  moOf,
  newEx,
  nextRR,
  reTarget,
  rrFor,
  uid,
} from './lib.js'
import { DEL, put, saveActive, saveProfile } from './storage.js'
import { pEdit, pNew, pSave, pSets, pStart, redoPR } from './past.js'
import { M, PART, clone, esc, planRest } from './data.js'
import { shEx, shMus, shSrc } from '../sheets/info.jsx'
import { shMe } from '../sheets/me.jsx'
import { bkCode, bkExport, bkSync, fbOut, fbReset, fbSign, fbSync } from './sync.js'
import { QS, clearChat, coachAsk } from './coach.js'
import { doseR } from './analysis.js'
/* 按鈕動作：畫面上的 data-act 對應到這裡的函式 */
export function openLib(mode, target) {
  UI.L = { mode, target, q: '', pt: '', m: '', eq: '', sel: [] }
  openSheet(shLib)
}
export const A = {
  blank: () => start('自由訓練 ' + fmtD(Date.now()), [], null),
  /* 12/12 Allen：紀錄頁和首頁右上角＋先跳選單（首頁一律當今天）。日曆選的是今天（或沒選、或選到未來的日子）→ 開始新的訓練；選的是過去的日子 → 補登那天的訓練 */
  car: d => {
    const c = $('#car')
    if (!c) return
    const n = c.children.length,
      r = Math.round(c.scrollLeft / c.clientWidth),
      i = c._tt && Date.now() - c._tt < 700 ? c._ti : r,
      j = (i + +d.d + n) % n
    c._ti = j
    c._tt = Date.now()
    c.scrollTo({ left: c.clientWidth * j, behavior: Math.abs(j - i) > 1 ? 'auto' : 'smooth' })
  },
  tpl: d => openSheet(() => shTpl(d.id)),
  newtpl: () => {
    const t = { id: uid('t'), name: '新範本', last: 0, ex: [] }
    S.profile.tpls.unshift(t)
    saveProfile()
    render()
    openSheet(() => shTpl(t.id))
  },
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
  toggle: d => {
    const x = S.active.ex[+d.e]
    x.open = !x.open
    saveActive()
    render()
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
    render()
  },
  delset: d => {
    const x = S.active.ex[+d.e]
    if (x.sets.length > 1) {
      x.sets.pop()
      saveActive()
      render()
    }
  },
  resttime: async d => {
    const i = +d.e,
      x = S.active.ex[i],
      v = await wheelPick(x.rest || 90, UI.anc)
    if (v == null || !S.active) return
    x.rest = v
    const r = S.active.rest
    if (r && r.e === i) reTarget(r, v)
    saveActive()
    render()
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
  restpick: async () => {
    const r = S.active && S.active.rest
    if (!r) return
    const v = await wheelPick(r.target)
    if (v == null || !S.active || S.active.rest !== r) return
    reTarget(r, v)
    const x = r.e != null && S.active.ex[r.e]
    if (x) x.rest = v
    saveActive()
    render()
  },
  restadj: d => {
    const r = S.active && S.active.rest
    if (!r) return
    reTarget(r, Math.max(5, r.target + +d.d))
    const x = r.e != null && S.active.ex[r.e]
    if (x) x.rest = r.target
    saveActive()
    render()
  },
  restskip: () => {
    S.active.rest = null
    saveActive()
    render()
  },
  addex: () => openLib('w'),
  wdown: () => {
    if (UI.wfrom && UI.wfrom !== 'workout' && history.length > 1) history.back()
    else location.replace('#train')
  },
  finish,
  close: closeSheet,
  scrim: (d, b, ev) => {
    if (ev.target === b && !b.classList.contains('pg') && performance.now() - (UI.shAt || 0) > 450)
      closeSheet()
  },
  again: d => {
    const w = S.workouts.find(w => w.id === d.id)
    if (w) start(w.name, w.ex, w.tpl)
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
  tset: d => {
    const t = curTpl(),
      x = t.ex[+d.i]
    if (t.sample) return
    if (+d.d > 0) {
      const l = x.sets[x.sets.length - 1] || { r: 10, kg: '' }
      x.sets.push({ r: l.r, kg: l.kg })
    } else if (x.sets.length > 1) x.sets.pop()
    saveProfile()
    render()
  },
  tdel: d => {
    const t = curTpl()
    if (t.sample) return
    t.ex.splice(+d.i, 1)
    saveProfile()
    render()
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
  exinfo: d => openSheet(() => shEx(d.id)),
  mus: d => openSheet(() => shMus(d.m)),
  bm: d => {
    if ((UI.bm || 'vol') === d.v) return
    UI.bm = d.v
    render()
  },
  src: () => openSheet(shSrc),
  me: () => openSheet(shMe),
  bkcode: () => {
    const c = bkCode()
    ;(navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(
      () => toast('已複製，貼到 Apps Script'),
      () => {
        const d = $('.bkd')
        if (d) {
          d.open = true
          const t = d.querySelector('textarea')
          t.focus()
          t.select()
        }
        toast('請長按程式碼全選複製')
      },
    )
  },
  bknow: () => bkSync(true),
  fblogin: () => fbSign(false),
  fbsignup: () => fbSign(true),
  fbreset: () => fbReset(),
  fbout: () => fbOut(),
  fbnow: () => fbSync(true),
  bkexp: () => bkExport(),
  bkimp: () => {
    const f = $('#bkfile')
    f && f.click()
  },
  cq: d => {
    let q = QS[+d.i]
    if (+d.i === 3) {
      const t = S.profile.tpls.slice().sort(byLast)[0]
      if (t) q = `幫我把「${t.name}」這個範本壓到 45 分鐘內`
    }
    coachAsk(q)
  },
  csend: () => {
    const n = $('#cin')
    coachAsk(n ? n.value : UI.cq)
  },
  chatclr: async () => {
    if (
      (await ask('清除對話？', '教練的對話紀錄會刪除，訓練紀錄不受影響。', [
        ['清除', 'danger'],
        ['取消'],
      ])) !== 0
    )
      return
    if (UI.busy) return
    clearChat()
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
    renderSheet()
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
    if (L.mode === 'tpl') {
      const t = S.profile.tpls.find(t => t.id === L.target)
      if (t && !t.sample) {
        const b = t.ex.length ? t.ex[t.ex.length - 1].block : ''
        L.sel.forEach(id => {
          const p = lastOf(id),
            e = exById(id),
            rr = doseR(e),
            r = e.u === 's' ? rr[0] : rr[1]
          t.ex.push({
            id,
            block: b,
            sets: p
              ? p.sets.map(s => ({ r: s.r, kg: s.kg }))
              : [
                  { r, kg: '' },
                  { r, kg: '' },
                  { r, kg: '' },
                ],
          })
        })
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
      a.ex.forEach(x => (x.open = false))
      const b = a.ex.length ? a.ex[a.ex.length - 1].block : '',
        k0 = a.ex.length
      L.sel.forEach((id, k) => a.ex.push(newEx(id, b, null, null, k === 0)))
      saveActive(true)
      closeSheet()
      afterRender(() => {
        const n = document.querySelectorAll('section.ex[data-dl="act"]')[k0]
        n && n.scrollIntoView({ block: 'center', behavior: RM() ? 'auto' : 'smooth' })
      })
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
export function curTpl() {
  let t = null
  for (let k = ST.length - 1; k >= 0; k--) {
    const r = ST[k]()
    if (r.cur) {
      t = S.profile.tpls.find(x => x.id === r.cur)
      break
    }
  }
  return t || { ex: [], name: '' }
}
/* 首頁恢復度圓圈：只有點在圓圈上（跟圓圈本身差不多大）才打開恢復度頁；左右滑動不受影響 */
export const onRing = (sl, ev) => {
  const r = sl.querySelector('.ring')
  if (!r || !ev.detail) return true
  const q = r.getBoundingClientRect()
  return (
    Math.hypot(ev.clientX - (q.left + q.width / 2), ev.clientY - (q.top + q.height / 2)) <=
    q.width / 2
  )
}
/* 選單（＋、動作選項、訓練選項、加入範本）選到某一項時要做的事 */
export function lplusPick(c, k) {
  if (k) {
    pNew(k)
    return
  }
  if (c === 'blank') {
    A.blank()
    return
  }
  const t = S.profile.tpls.find(t => t.id === c)
  if (t) start(t.name, t.ex, t.id)
}
export async function exMenuPick(i, c) {
  const a = S.active
  if (!a || !a.ex[i]) return
  if (c === 'info') {
    openSheet(() => shEx(a.ex[i].id))
    return
  }
  const sv = () => {
    saveActive(true)
    render()
  }
  if (c === 'up' && i > 0) {
    keepRest(a, () => {
      ;[a.ex[i - 1], a.ex[i]] = [a.ex[i], a.ex[i - 1]]
    })
    sv()
  } else if (c === 'down' && i < a.ex.length - 1) {
    keepRest(a, () => {
      ;[a.ex[i + 1], a.ex[i]] = [a.ex[i], a.ex[i + 1]]
    })
    sv()
  } else if (c === 'swap') openLib('swap', i)
  else if (c === 'del') {
    const y = a.ex[i]
    if (
      y.sets.some(s => s.done) &&
      (await ask('刪除這個動作？', '已完成的組也會一起刪掉。', [['刪除', 'danger'], ['取消']])) !==
        0
    )
      return
    keepRest(a, () => {
      const k = a.ex.indexOf(y)
      if (k >= 0) a.ex.splice(k, 1)
    })
    sv()
  }
}
export async function wMenuPick(c) {
  const a = S.active
  if (!a) return
  if (c === 'tpl') {
    tplFromW({
      name: a.name,
      ex: a.ex.map(x => ({
        id: x.id,
        block: x.block,
        sets: x.sets.map(s => ({ r: s.r || s.pr || 10, kg: s.kg || s.pk || '' })),
      })),
    })
    toast('已存成範本')
  } else if (c === 'open') {
    a.ex.forEach(x => (x.open = true))
    saveActive()
    render()
  } else if (
    c === 'quit' &&
    (await ask('放棄這次訓練？', '已記錄的組都不會儲存。', [['放棄', 'danger'], ['繼續訓練']])) ===
      0
  ) {
    S.active = null
    saveActive(true)
    location.hash = 'train'
  }
}
export function sugAdd(eid, tid) {
  const e = exById(eid)
  let t = tid && S.profile.tpls.find(x => x.id === tid && !x.sample)
  if (t && t.ex.some(x => x.id === e.id)) {
    toast(`已經在「${t.name}」裡了`)
    return
  }
  if (!t) {
    t = { id: uid('t'), name: '補強 ' + M[e.p[0]], last: 0, ex: [] }
    S.profile.tpls.unshift(t)
  }
  const rr = doseR(e),
    r = e.u === 's' ? rr[0] : Math.round((rr[0] + rr[1]) / 2)
  t.ex.push({
    id: e.id,
    block: '',
    rr,
    sets: [
      { r, kg: '' },
      { r, kg: '' },
      { r, kg: '' },
    ],
  })
  t.sample = false
  saveProfile()
  render()
  toast(`已加入「${t.name}」`)
}
export const shTop = () =>
  afterRender(() => {
    const b = document.querySelector('#sheets .shb')
    if (b) b.scrollTop = 0
  })
