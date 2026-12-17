/* 休息時間到了：嗶兩聲＋震動。瀏覽器要使用者先碰過畫面才准出聲，所以第一次觸碰時建立音效。 */
import { S } from '../core/state.js'
import { saveActive } from '../core/storage.js'
let AC = null
export function beep() {
  try {
    navigator.vibrate && navigator.vibrate([200, 100, 200])
  } catch (e) {}
  if (!AC) return
  try {
    ;[0, 0.25].forEach(d => {
      const o = AC.createOscillator(),
        g = AC.createGain()
      o.frequency.value = 880
      o.connect(g)
      g.connect(AC.destination)
      const t = AC.currentTime + d
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
      o.start(t)
      o.stop(t + 0.2)
    })
  } catch (e) {}
}
/* 第一次觸碰畫面時建立音效（之後被系統暫停就叫醒它） */
export function unlockAudio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)()
    } catch (e) {}
  } else if (AC.state === 'suspended') AC.resume().catch(() => {})
}
/* 每 0.25 秒看一次休息時間，到了就嗶一次；回傳停止的函式 */
export function watchRest() {
  const tk = setInterval(() => {
    const a = S.active,
      x = a && a.rest
    if (x && !x.beeped && (Date.now() - x.at) / 1000 > x.target) {
      x.beeped = true
      saveActive()
      beep()
    }
  }, 250)
  return () => clearInterval(tk)
}
