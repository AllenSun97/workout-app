/* 按鈕動作：換頁、關閉表單 */
import { UI, closeSheet } from '../state.js'
import { $ } from '../lib.js'

export const navigationActions = {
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
  close: closeSheet,
  scrim: (d, b, ev) => {
    if (ev.target === b && !b.classList.contains('pg') && performance.now() - (UI.shAt || 0) > 450)
      closeSheet()
  },
}
