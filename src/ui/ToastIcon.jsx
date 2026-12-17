/* 提示左邊的圖示；新紀錄的獎盃出現時彈一下、噴出小點（skill「Like Burst」） */
import { useLayoutEffect, useRef } from 'react'
import { Ic } from './bits.jsx'
import { burst } from './motion/check.js'

export function ToastIcon({ n }) {
  const r = useRef(null)
  useLayoutEffect(() => {
    if (n !== 'trophy') return
    const t = setTimeout(() => {
      const s = r.current,
        host = s && s.isConnected && s.closest('[data-glass-toast]')
      if (host) burst(host, s.querySelector('svg'))
    }, 100)
    return () => clearTimeout(t)
  }, [n])
  return (
    <span ref={r} style={{ display: 'contents' }}>
      <Ic n={n} />
    </span>
  )
}
