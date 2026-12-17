/* 動效共用的曲線和彈簧（從原本 App 搬過來，數值不變） */
import { flushSync } from 'react-dom'
import { RM } from '../../core/lib.js'
export { RM }

/* 要先量舊位置、改資料、再量新位置的動畫：改資料後讓 React 立刻畫完 */
export const flush = fn => flushSync(fn)

export const IOS = 'cubic-bezier(.32,.72,0,1)'
/* 彈簧（照 d3motion-pro skill 的預設值）：瀏覽器支援 CSS linear() 才用，不然退回 iOS 曲線 */
const SPS = !!(
  window.CSS &&
  CSS.supports &&
  CSS.supports('transition-timing-function', 'linear(0,1)')
)
export const SOFT = ms =>
  SPS
    ? {
        duration: 533,
        easing:
          'linear(0,0.144,0.381,0.607,0.781,0.898,0.967,1.002,1.016,1.019,1.016,1.011,1.007,1.004,1.002,1.001,1)',
      }
    : { duration: ms, easing: IOS }
export const XF = SPS
  ? 'linear(0,0.072,0.22,0.38,0.526,0.647,0.743,0.816,0.87,0.91,0.939,0.96,0.974,0.985,0.992,0.997,1)'
  : 'ease-out'
export const EXPO = SPS
  ? 'linear(0,0.352,0.58,0.728,0.824,0.886,0.927,0.953,0.97,0.981,0.988,0.992,0.995,0.997,0.999,0.999,1)'
  : 'cubic-bezier(.16,1,.3,1)'
/* skill 的彈簧解法（半隱式 Euler、每步 1/120 秒），算出每一格（60fps）的位置；v0 是起始速度 */
export const SPR = (k, c, a, b, v0 = 0) => {
  let x = a,
    v = v0
  const f = [a]
  for (let n = 0; n < 240; n++) {
    for (let t = 0; t < 2; t++) {
      v += (-k * (x - b) - c * v) / 120
      x += v / 120
    }
    f.push(x)
    if (n > 6 && Math.abs(v) < 0.01 && Math.abs(x - b) < 0.001) break
  }
  f[f.length - 1] = b
  return f
}
/* 一串逐格的位置要跑多久（60fps） */
export const FMS = f => ((f.length - 1) * 1000) / 60
