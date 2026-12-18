/* 輸入欄的游標放在最後面（從右邊接著打）。
   數字欄（kg、次數、體重、分鐘等）：游標永遠只能在最後，點第二下、長按、拖曳、選取都會被拉回最後，也不跳出「貼上／選取」選單。
   其他文字欄：只有剛點進去那一下放到最後，之後照系統原本的方式移游標。 */
const SEL = /^(text|search|tel|url|email|password)$/
const canSet = t =>
  (t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && SEL.test(t.type))) &&
  !t.readOnly &&
  !t.disabled
const isNum = t =>
  t instanceof HTMLInputElement && /^(numeric|decimal)$/.test(t.inputMode) && canSet(t)
const toEnd = t => {
  if (document.activeElement !== t) return
  const n = t.value.length
  if (t.selectionStart === n && t.selectionEnd === n) return
  try {
    t.setSelectionRange(n, n)
  } catch {
    /* 有些欄位不能設定游標，維持原狀 */
  }
}
const MOVE = 10 // 手指移動超過這個距離就當成捲動，不攔截

export function initCaretEnd() {
  let fresh = null,
    clear = 0
  document.addEventListener(
    'focusin',
    e => {
      const t = e.target
      if (!canSet(t)) return
      fresh = t
      clearTimeout(clear)
      /* iPhone 在點擊結束時才放游標，所以點完那一下之後再放一次 */
      clear = setTimeout(() => fresh === t && (fresh = null), 600)
      toEnd(t)
      requestAnimationFrame(() => toEnd(t))
    },
    true,
  )
  const after = e => {
    const t = fresh
    if (!t || e.target !== t) return
    setTimeout(() => (isNum(t) || t.selectionStart === t.selectionEnd) && toEnd(t), 0)
  }
  for (const ev of ['touchend', 'mouseup', 'click']) document.addEventListener(ev, after, true)

  /* 游標一被移走：數字欄任何時候都拉回最後（連選取也取消）；文字欄只在剛點進去那一下、而且沒有選取時拉回 */
  document.addEventListener('selectionchange', () => {
    const t = document.activeElement
    if (isNum(t)) return toEnd(t)
    const f = fresh
    if (f && f.selectionStart === f.selectionEnd) toEnd(f)
  })
  document.addEventListener('select', e => isNum(e.target) && toEnd(e.target), true)
  /* 鍵盤：數字欄不能用方向鍵、Home 移游標；按任何鍵之前先確定游標在最後，所以刪除一定從最後一個字刪 */
  const NAV = /^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End|PageUp|PageDown)$/
  document.addEventListener(
    'keydown',
    e => {
      const t = e.target
      if (!isNum(t)) return
      if (NAV.test(e.key)) e.preventDefault()
      toEnd(t)
    },
    true,
  )

  /* 數字欄：還沒點進去的欄位照系統原本的方式點進去（鍵盤一定會出來），再把游標放到最後。
     正在打字的欄位，手指一碰就攔下，系統就不會放游標、出放大鏡或跳出選單；
     從這個欄位開始滑動時，由這裡自己捲動頁面（放開後照速度再滑一段），所以照樣可以捲動 */
  let sx = 0,
    sy = 0,
    ly = 0,
    lt = 0,
    v = 0,
    moved = false,
    held = null,
    box = null,
    coast = 0,
    lastTouch = -1e9
  const scroller = el => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n
    }
    return document.scrollingElement
  }
  document.addEventListener(
    'touchstart',
    e => {
      const t = e.target
      held = null
      lastTouch = e.timeStamp
      cancelAnimationFrame(coast)
      if (!isNum(t) || document.activeElement !== t) return
      e.preventDefault()
      const p = e.touches[0]
      sx = p.clientX
      sy = ly = p.clientY
      lt = e.timeStamp
      v = 0
      moved = false
      held = t
      box = scroller(t)
    },
    { capture: true, passive: false },
  )
  document.addEventListener(
    'touchmove',
    e => {
      if (!held) return
      const p = e.touches[0]
      if (!moved && Math.hypot(p.clientX - sx, p.clientY - sy) <= MOVE) return
      moved = true
      const dy = ly - p.clientY
      const dt = Math.max(1, e.timeStamp - lt)
      v = dy / dt
      box.scrollTop += dy
      ly = p.clientY
      lt = e.timeStamp
    },
    { capture: true, passive: true },
  )
  document.addEventListener(
    'touchend',
    e => {
      const t = held
      held = null
      if (!t || e.target !== t) return
      e.preventDefault()
      if (!moved) return toEnd(t)
      /* 放開後照手指速度再滑一段，慢慢停下 */
      let last = performance.now()
      const step = now => {
        const dt = now - last
        last = now
        v *= Math.pow(0.95, dt / 16)
        if (Math.abs(v) < 0.02) return
        box.scrollTop += v * dt
        coast = requestAnimationFrame(step)
      }
      if (e.timeStamp - lt < 100) coast = requestAnimationFrame(step)
    },
    { capture: true, passive: false },
  )
  document.addEventListener('contextmenu', e => isNum(e.target) && e.preventDefault(), true)
  /* 用滑鼠點也一樣，不讓游標落在中間（手指點的不管，那是系統補發的滑鼠事件） */
  document.addEventListener(
    'mousedown',
    e => {
      const t = e.target
      if (!isNum(t) || e.button !== 0 || e.timeStamp - lastTouch < 1000) return
      e.preventDefault()
      if (document.activeElement !== t) t.focus()
      toEnd(t)
    },
    true,
  )
}
