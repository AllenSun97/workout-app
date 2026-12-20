import { S, ST, UI, afterRender, ask, findTpl, openSheet, render, toast } from './state.js'
import { navigate } from './nav.js'
import { shLib } from '../sheets/exercise-library.jsx'
import { keepRest, start, tplFromW } from './workout.js'
import { exById, uid } from './lib.js'
import { saveActive, saveProfile } from './storage.js'
import { pNew } from './past.js'
import { M } from './data.js'
import { shEx } from '../sheets/info.jsx'
import { shNote } from '../sheets/note.jsx'
import { doseR } from './analysis.js'
import { workoutActions } from './actions/workout.js'
import { navigationActions } from './actions/navigation.js'
import { templatesActions } from './actions/templates.js'
import { historyActions } from './actions/history.js'
import { libraryActions } from './actions/library.js'
import { settingsActions } from './actions/settings.js'
import { coachActions } from './actions/coach.js'
import { accordMany, flipSwap, rowOut } from '../ui/motion/rows.js'
/* 按鈕動作：畫面上的 data-act 對應到這裡的函式（依功能分在 actions/ 資料夾）。
   下面是好幾個動作共用的小工具，以及選單挑完後要做的事。 */
export const A = {
  ...workoutActions,
  ...navigationActions,
  ...templatesActions,
  ...historyActions,
  ...libraryActions,
  ...settingsActions,
  ...coachActions,
}
/* 打開運動資料庫：mode 是挑選後要做什麼（加進訓練、範本或換動作），target 是加到哪裡 */
export function openLib(mode, target) {
  UI.L = { mode, target, q: '', pt: '', m: '', eq: '', sel: [] }
  openSheet(shLib)
}
export function curTpl() {
  let t = null
  for (let k = ST.length - 1; k >= 0; k--) {
    const r = ST[k]()
    if (r.cur) {
      t = findTpl(r.cur)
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
  if (c === 'note') {
    const id = a.ex[i].id
    openSheet(() => shNote(id))
    return
  }
  const sv = () => {
    saveActive(true)
    render()
  }
  if (c === 'up' && i > 0)
    flipSwap('act', i, i - 1, () => {
      keepRest(a, () => {
        ;[a.ex[i - 1], a.ex[i]] = [a.ex[i], a.ex[i - 1]]
      })
      sv()
    })
  else if (c === 'down' && i < a.ex.length - 1)
    flipSwap('act', i, i + 1, () => {
      keepRest(a, () => {
        ;[a.ex[i + 1], a.ex[i]] = [a.ex[i], a.ex[i + 1]]
      })
      sv()
    })
  else if (c === 'swap') openLib('swap', i)
  else if (c === 'del') {
    const y = a.ex[i]
    if (
      y.sets.some(s => s.done) &&
      (await ask('刪除這個動作？', '已完成的組也會一起刪掉。', [['刪除', 'danger'], ['取消']])) !==
        0
    )
      return
    rowOut(document.querySelector(`section.ex[data-dl="act"][data-di="${i}"]`), () => {
      keepRest(a, () => {
        const k = a.ex.indexOf(y)
        if (k >= 0) a.ex.splice(k, 1)
      })
      sv()
    })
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
    accordMany(
      'act',
      a.ex.map((x, k) => (x.open ? -1 : k)).filter(k => k >= 0),
      () => {
        a.ex.forEach(x => (x.open = true))
        saveActive()
        render()
      },
    )
  } else if (
    c === 'quit' &&
    (await ask('放棄這次訓練？', '已記錄的組都不會儲存。', [['放棄', 'danger'], ['繼續訓練']])) ===
      0
  ) {
    S.active = null
    saveActive(true)
    navigate('train')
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
