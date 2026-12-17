/* 休息時間轉盤（分、秒兩欄，捲動對齊）。照原本 App 的做法畫在 #modal 裡 */
import { RM } from '../core/lib.js'
import { icStr } from './bits.jsx'

export function wheelPick(sec, anc) {
  return new Promise(res => {
    const m = document.getElementById('modal'),
      H = 40,
      mm = Math.min(10, Math.floor(sec / 60)),
      ss = (Math.round((sec % 60) / 5) * 5) % 60
    const col = (k, n, step, u) =>
      `<div class="wpc" data-k="${k}" role="listbox" aria-label="${u}">${Array.from({ length: n }, (_, i) => `<div role="option" data-v="${i * step}">${i * step} ${u}</div>`).join('')}</div>`
    m.innerHTML = `<div class="scrim wps"><div class="wp" role="dialog" aria-modal="true" aria-label="休息時間"><div class="wph"><b>休息時間</b><button class="ib wpok" aria-label="確定">${icStr('check')}</button></div><div class="wpw"><i class="wpband" aria-hidden="true"></i>${col('m', 11, 1, '分')}${col('s', 12, 5, '秒')}</div></div></div>`
    const sc = m.querySelector('.wps'),
      cs = [...m.querySelectorAll('.wpc')]
    document.body.classList.add('wpopen')
    {
      const p = m.querySelector('.wp')
      if (anc && anc.isConnected && !anc.closest('.restbar')) {
        const top =
            innerHeight - p.offsetHeight - 8 - parseFloat(getComputedStyle(p).marginBottom || 0),
          b = anc.getBoundingClientRect().bottom + 12
        if (b > top) window.scrollBy({ top: b - top, behavior: RM() ? 'auto' : 'smooth' })
      }
    }
    const mark = c => {
      const i = Math.round(c.scrollTop / H),
        it = c.children
      if (c._i === i) return
      c._i = i
      ;[...it].forEach((e, j) => {
        e.classList.toggle('on', j === i)
        e.setAttribute('aria-selected', j === i)
      })
    }
    cs.forEach((c, k) => {
      c.scrollTop = (k ? ss / 5 : mm) * H
      mark(c)
      let q = 0
      c.addEventListener(
        'scroll',
        () => {
          if (!q)
            q = requestAnimationFrame(() => {
              q = 0
              mark(c)
            })
        },
        { passive: true },
      )
      c.addEventListener('click', e => {
        const t = e.target.closest('[data-v]')
        if (t)
          c.scrollTo({ top: [...c.children].indexOf(t) * H, behavior: RM() ? 'auto' : 'smooth' })
      })
    })
    const done = v => {
      document.body.classList.remove('wpopen')
      const p = m.querySelector('.wp')
      if (RM() || !p) {
        m.innerHTML = ''
        res(v)
        return
      }
      sc.classList.add('out')
      p.addEventListener(
        'animationend',
        () => {
          m.innerHTML = ''
        },
        { once: true },
      )
      setTimeout(() => {
        if (m.contains(sc)) m.innerHTML = ''
      }, 400)
      res(v)
    }
    m.querySelector('.wpok').onclick = e => {
      e.stopPropagation()
      const v =
        (+cs[0].children[Math.round(cs[0].scrollTop / H)]?.dataset.v || 0) * 60 +
        (+cs[1].children[Math.round(cs[1].scrollTop / H)]?.dataset.v || 0)
      done(Math.max(5, v))
    }
    sc.addEventListener('click', e => {
      if (e.target === sc) done(null)
    })
    m.querySelector('.wp').addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        done(null)
      }
    })
    m.querySelector('.wpok').focus({ preventScroll: true })
  })
}
