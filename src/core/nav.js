/* 返回手勢／返回鍵（12/17 Allen：各主頁禁止往回滑，只有內容頁（面板）往回滑才回到主頁）。
   歷史記錄：最底下一層是「擋板」（d=0），主頁在 d=1，每開一層面板再疊一層。
   - 主頁（訓練、紀錄、部位、教練、恢復、訓練中）往回滑：退到擋板，馬上被推回來，畫面不動
   - 分頁互換：換掉 d=1 那層，不新增記錄
   - 開面板：疊一層，往回滑就是關掉最上面的面板，回到它所在的主頁
   - 用程式關面板時，把多的記錄退掉，往回滑才不會多出一次沒反應的滑動
   面板的開關散在很多地方直接改 ST，所以每次畫面更新後比對「該有的深度」和「歷史記錄的深度」，不一樣就補齊或退掉 */
import { ROUTES, ST, render, subscribe } from './state.js'

const cur = () => {
  const h = location.hash.slice(1) || 'train'
  return ROUTES.includes(h) ? h : 'train'
}
const rd = () => 1
let last = 'train'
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
  last = cur()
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
  if (cur() === r) return
  ST.length = 0
  const apply = () => {
    history.replaceState({ d: 1 }, '', '#' + r)
    hd = 1
    last = r
    fire()
  }
  if (hd > 1) {
    const n = hd - 1
    hd = 1
    quiet(n, apply)
    return
  }
  apply()
}

export function initNav() {
  const d = history.state && typeof history.state.d === 'number' ? history.state.d : null
  if (d === null) {
    /* 最底下墊一層「擋板」：各主頁往回滑到這裡會被推回來，等於主頁不能往回滑 */
    const r = cur()
    /* 加到主畫面的版本沒有瀏覽器分頁，歷史記錄只有一層：主頁完全沒有可退的，邊緣滑動不會啟動（連晃都不會） */
    const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches
    if (app) history.replaceState({ d: 1 }, '', '#' + r)
    else {
      history.replaceState({ d: 0 }, '', '#' + r)
      history.pushState({ d: 1 }, '', '#' + r)
    }
    hd = 1
  } else hd = d
  last = cur()
  window.addEventListener('popstate', e => {
    if (wait) {
      const f = wait
      wait = null
      f()
      sync()
      return
    }
    const td = e.state && typeof e.state.d === 'number' ? e.state.d : 0
    if (td < 1) {
      /* 退到擋板了（在主頁往回滑）：推回原本那頁，畫面不動 */
      history.pushState({ d: 1 }, '', '#' + last)
      hd = 1
      return
    }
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
