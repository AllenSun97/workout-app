/* 返回手勢／返回鍵：用瀏覽器的歷史記錄讓「往回滑」符合直覺（12/17 Allen：從部位往右滑會跳到教練）。
   歷史記錄只記「深度」：最底下是「訓練」首頁，其他分頁疊一層，面板（詳情、選單頁）每開一層再疊一層。
   - 分頁之間互換：不新增記錄（換掉最上面那層），所以往回滑不會在分頁之間亂跳，而是回到「訓練」首頁
   - 開面板：疊一層，往回滑就是關掉最上面的面板
   - 關面板／回首頁用程式做時，把多的記錄退掉，往回滑才不會多出一次沒反應的滑動
   面板的開關散在很多地方直接改 ST，所以每次畫面更新後比對「該有的深度」和「歷史記錄的深度」，不一樣就補齊或退掉 */
import { ROUTES, ST, render, subscribe } from './state.js'

const cur = () => {
  const h = location.hash.slice(1) || 'train'
  return ROUTES.includes(h) ? h : 'train'
}
const rd = () => (cur() !== 'train' ? 1 : 0)
let hd = 0
let wait = null

function quiet(n, then) {
  wait = then || (() => {})
  history.go(-n)
  /* 萬一沒有收到 popstate（例如歷史記錄被清掉），不要卡死 */
  const w = wait
  setTimeout(() => {
    if (wait === w) {
      wait = null
      w()
      sync()
    }
  }, 600)
}
function sync() {
  if (wait) return
  const w = rd() + ST.length
  if (w > hd) {
    for (; hd < w; hd++) history.pushState({ d: hd + 1 }, '')
  } else if (w < hd) {
    const n = hd - w
    hd = w
    quiet(n)
  }
}
const fire = () => window.dispatchEvent(new HashChangeEvent('hashchange'))

export function navigate(r) {
  if (!ROUTES.includes(r)) r = 'train'
  const from = cur()
  if (from === r) return
  const a = from !== 'train' ? 1 : 0
  const b = r !== 'train' ? 1 : 0
  ST.length = 0
  const apply = () => {
    if (a === 0 && b === 1) {
      history.pushState({ d: 1 }, '', '#' + r)
      hd = 1
    } else if (a === 1 && b === 1) {
      history.replaceState({ d: 1 }, '', '#' + r)
      hd = 1
    }
    fire()
  }
  if (a === 1 && b === 0) {
    const n = hd
    hd = 0
    if (n > 0) quiet(n)
    else {
      history.replaceState({ d: 0 }, '', '#train')
      fire()
    }
    return
  }
  const keep = a // 目前分頁自己佔的那一層
  if (hd > keep) {
    const n = hd - keep
    hd = keep
    quiet(n, apply)
    return
  }
  apply()
}

export function initNav() {
  const d = history.state && typeof history.state.d === 'number' ? history.state.d : null
  if (d === null) {
    const r = cur()
    history.replaceState({ d: 0 }, '', '#train')
    hd = 0
    if (r !== 'train') {
      history.pushState({ d: 1 }, '', '#' + r)
      hd = 1
    }
  } else hd = d
  window.addEventListener('popstate', e => {
    if (wait) {
      const f = wait
      wait = null
      f()
      sync()
      return
    }
    const td = e.state && typeof e.state.d === 'number' ? e.state.d : 0
    hd = td
    const allowed = Math.max(0, td - rd())
    while (ST.length > allowed) ST.pop()
    render()
  })
  /* 分頁列的 <a href="#log"> 原本會讓瀏覽器自己多記一筆歷史；攔下來，交給 navigate */
  document.addEventListener('click', ev => {
    if (ev.defaultPrevented || ev.button > 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey) return
    const a = ev.target.closest && ev.target.closest('a[href^="#"]')
    if (!a) return
    const r = a.getAttribute('href').slice(1)
    if (!ROUTES.includes(r)) return
    ev.preventDefault()
    navigate(r)
  })
  subscribe(sync)
  sync()
}
