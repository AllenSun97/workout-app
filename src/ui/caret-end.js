/* 輸入欄一點進去，游標就放在最後面（從右邊接著打），不會停在數字前面。
   只管「剛點進去」那一下：已經在打字時再點欄位中間，照系統原本的方式移游標 */
const SEL = /^(text|search|tel|url|email|password)$/

const canSet = t =>
  (t instanceof HTMLTextAreaElement || (t instanceof HTMLInputElement && SEL.test(t.type))) &&
  !t.readOnly &&
  !t.disabled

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
      /* iPhone 在點擊結束時才放游標，所以點完那一下之後再放一次；之後的點擊不再干涉 */
      clear = setTimeout(() => fresh === t && (fresh = null), 600)
      toEnd(t)
      requestAnimationFrame(() => toEnd(t))
    },
    true,
  )
  const after = e => {
    const t = fresh
    if (!t || e.target !== t) return
    setTimeout(() => toEnd(t), 0)
  }
  for (const ev of ['touchend', 'mouseup', 'click']) document.addEventListener(ev, after, true)
  /* iPhone 有時在上面幾個事件之後才把游標放到點的位置；在這一下的時間內，游標被移走就再放回最後（選取文字時不管） */
  document.addEventListener('selectionchange', () => {
    const t = fresh
    if (t && t.selectionStart === t.selectionEnd) toEnd(t)
  })
}
