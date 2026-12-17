/* 返回手勢／返回鍵（12/17 Allen：各主頁禁止往回滑，只有內容頁（面板）往回滑才回到主頁）。
   歷史記錄：最底下一層是「擋板」（d=0），主頁在 d=1，每開一層面板再疊一層。
   - 主頁（訓練、紀錄、部位、教練、恢復、訓練中）往回滑：退到擋板，馬上被推回來，畫面不動
   - 分頁互換：換掉 d=1 那層，不新增記錄
   - 開面板：疊一層，往回滑就是關掉最上面的面板，回到它所在的主頁
   - 用程式關面板時，把多的記錄退掉，往回滑才不會多出一次沒反應的滑動
   面板的開關散在很多地方直接改 ST，所以每次畫面更新後比對「該有的深度」和「歷史記錄的深度」，不一樣就補齊或退掉 */
import { ROUTES, ST, closeSheet, guardClose, render, subscribe } from './state.js'

/* 加到主畫面（沒有瀏覽器分頁）：內容頁不放進歷史記錄，邊緣右滑改由自己處理。
   原因：系統的返回手勢會先播一次自己的滑出動畫（帶陰影），App 再播一次，就會閃一下陰影 */
const APP = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches)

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
  const w = rd() + (APP ? 0 : ST.length)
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
    if (APP) history.replaceState({ d: 1 }, '', '#' + r)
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
    if (APP) {
      /* 主畫面版：任何系統的上一頁／下一頁（含從右邊緣往左滑的「往前」）都不換頁；推一層新的，順便清掉前面留下的「往前」記錄 */
      history.pushState({ d: 1 }, '', '#' + last)
      hd = 1
      return
    }
    const td = e.state && typeof e.state.d === 'number' ? e.state.d : 0
    if (td < 1) {
      /* 退到擋板了（在主頁往回滑）：推回原本那頁，畫面不動 */
      history.pushState({ d: 1 }, '', '#' + last)
      hd = 1
      return
    }
    if (td < hd && guardClose()) {
      /* 關掉前被攔下來問（例如沒儲存的新範本）：把剛退掉的那層記錄補回去 */
      history.pushState({ d: hd }, '', '#' + cur())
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
  if (APP) {
    let t = null
    document.addEventListener(
      'touchstart',
      e => {
        const c = e.touches[0]
        t =
          ST.length && e.touches.length === 1 && c.clientX <= 24
            ? { x: c.clientX, y: c.clientY, go: false }
            : null
      },
      { passive: true },
    )
    document.addEventListener(
      'touchmove',
      e => {
        if (!t) return
        const c = e.touches[0],
          dx = c.clientX - t.x,
          dy = c.clientY - t.y
        if (!t.go && dx > 10 && dx > Math.abs(dy) * 1.5) t.go = true
        if (t.go && e.cancelable) e.preventDefault()
      },
      { passive: false },
    )
    document.addEventListener(
      'touchend',
      e => {
        if (!t) return
        const c = e.changedTouches[0],
          dx = c.clientX - t.x,
          ok = t.go && dx > 60
        t = null
        if (ok && ST.length) closeSheet()
      },
      { passive: true },
    )
    document.addEventListener('touchcancel', () => (t = null), { passive: true })
    /* 右邊緣往左滑（系統的「往前」手勢）：能擋就擋 */
    let rt = false
    document.addEventListener(
      'touchstart',
      e => {
        rt = e.touches.length === 1 && e.touches[0].clientX >= innerWidth - 24
      },
      { passive: true },
    )
    document.addEventListener(
      'touchmove',
      e => {
        if (rt && e.cancelable) e.preventDefault()
      },
      { passive: false },
    )
  }
  subscribe(sync)
  sync()
}
