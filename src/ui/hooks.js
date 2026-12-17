import { useEffect, useState } from 'react'
/* 每 250ms 重畫一次的時鐘（只有計時文字用，不會讓整頁一起重畫） */
export function useNow(ms = 250) {
  const [, set] = useState(0)
  useEffect(() => {
    const t = setInterval(() => set(n => n + 1), ms)
    return () => clearInterval(t)
  }, [ms])
  return Date.now()
}
/* 物件當 key 用：同一個動作搬位置時，React 認得出是同一個 */
const ids = new WeakMap()
let seq = 0
export const oid = o => {
  if (!o || typeof o !== 'object') return 'x' + seq++
  let v = ids.get(o)
  if (!v) {
    v = 'o' + ++seq
    ids.set(o, v)
  }
  return v
}
