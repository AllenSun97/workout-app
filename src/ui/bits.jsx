import { Fragment } from 'react'
/* 共用的小元件：圖示、縮圖、肌肉圖 */
import { MC } from '../core/data.js'
import { BSKIP, M2S, S2M } from '../core/lib.js'
import { artSvg, getBody } from '../core/assets.js'

export const Ic = ({ n, c = 'i' }) => (
  <svg className={c} aria-hidden="true">
    <use href={'#i-' + n} />
  </svg>
)
/* 把圖示畫成內嵌 SVG（不用 <use>）：分頁列的 Liquid Glass 鏡片會拍下 SVG 再畫進玻璃裡，
   <use> 指到的圖示在拍下的圖裡是空的，鏡片經過時圖示就不見了 */
const symCache = {}
const sym = n => {
  if (!(n in symCache)) {
    const s = typeof document !== 'undefined' && document.getElementById('i-' + n)
    symCache[n] = s ? { vb: s.getAttribute('viewBox'), html: s.innerHTML } : null
  }
  return symCache[n]
}
/* hole：實心圖示鏤空處的顏色。鏡片是把圖示拍成獨立圖片，讀不到 CSS 變數，會退回預設的白色，
   所以分頁列把顏色直接寫進去，鏡片裡和停下來時的鏤空才是同一個色 */
export const IcIn = ({ n, c = 'i', hole }) => {
  const s = sym(n)
  if (!s) return <Ic n={n} c={c} />
  const html = hole ? s.html.replace('var(--hole,#fff)', `var(--hole,${hole})`) : s.html
  return <svg className={c} aria-hidden="true" viewBox={s.vb} dangerouslySetInnerHTML={{ __html: html }} />
}
/* 給命令式的小工具（休息時間轉盤）用的字串版 */
export const icStr = (n, c = 'i') =>
  `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`

/* 插圖是自己 art.json 裡的 SVG 字串，用 innerHTML 放進去 */
export const Svg = ({ html, className, ...rest }) => (
  <div className={className} {...rest} dangerouslySetInnerHTML={{ __html: html }} />
)

export function Thumb({ e }) {
  const a = artSvg(e.id, 1, true)
  if (a) return <Svg className="thumb art" aria-hidden="true" html={a} />
  return (
    <div className="thumb">
      <Ic n={e.eq} />
      <i style={{ background: MC[e.p[0]] || '#999' }} />
    </div>
  )
}

/* 身體圖：pc(區塊) 回傳 [class, 點擊用的肌群] */
function BodyMap({ side, pc }) {
  const BODY = getBody()
  if (!BODY) return null
  const f = side === 'f',
    d = BODY[f ? 'front' : 'back']
  return (
    <svg className="bm" viewBox={f ? '0 0 724 1448' : '724 0 724 1448'} aria-hidden="true">
      <path className="ol" d={BODY.outline[f ? 0 : 1]} />
      {d.map((q, qi) => {
        const [c, m] = pc(q)
        return q.d.map((x, xi) => (
          <path
            key={qi + '-' + xi}
            d={x}
            className={c || undefined}
            {...(m ? { 'data-act': 'mus', 'data-m': m } : {})}
          />
        ))
      })}
    </svg>
  )
}
export function BodySvg({ side, cls, tap }) {
  return (
    <BodyMap
      side={side}
      pc={q => {
        const m = S2M[side][q.s]
        return [BSKIP.has(q.s) ? 'k' : (m && cls(m)) || '', tap && m ? m : null]
      }}
    />
  )
}
export function ExBody({ e, side }) {
  const sl = ms => new Set(ms.flatMap(m => (M2S[m] && M2S[m][side]) || []))
  const P = sl(e.p),
    Q = sl(e.s)
  return (
    <BodyMap
      side={side}
      pc={q => [BSKIP.has(q.s) ? 'k' : P.has(q.s) ? 'p' : Q.has(q.s) ? 's' : '', null]}
    />
  )
}
/* 「 · 」分隔、每段不斷行 */
export const Nw = ({ parts, sep = ' ·' }) =>
  parts.map((x, i, a) => (
    <Fragment key={i}>
      {i ? ' ' : ''}
      <em className="nw">
        {x}
        {i < a.length - 1 ? sep : ''}
      </em>
    </Fragment>
  ))

/* 動作縮圖按鈕：點了看動作說明 */
export const ExInfo = ({ e, id, style }) => (
  <button
    className="tb"
    style={style}
    data-act="exinfo"
    data-id={id}
    aria-label={`${e.n} 動作說明`}
  >
    <Thumb e={e} />
  </button>
)
