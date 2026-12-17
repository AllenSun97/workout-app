import { render } from './state.js'
/* 動作插圖（art.json：Open Exercise Art，CC BY-SA 4.0）和人體肌肉圖（body.json：react-native-body-highlighter，MIT） */

export let ART = null
export let BODY = null
export const base = import.meta.env.BASE_URL
export function loadAssets() {
  fetch(base + 'art.json?v=oea3')
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (j) {
        ART = j
        render()
      }
    })
    .catch(() => {})
  fetch(base + 'body.json')
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (j) {
        BODY = j
        render()
      }
    })
    .catch(() => {})
}
export const TH0 = new Set(['bench', 'incbench', 'cgbench'])
/* 回傳插圖的 SVG 字串（來自自己的 art.json）；thumb 時改用縮圖的取景 */
export const artSvg = (id, f, thumb) => {
  const a = ART && ART[id]
  if (!a) return ''
  if (thumb) f = TH0.has(id) ? 0 : 1
  const v = a[Math.min(f, a.length - 1)]
  return thumb
    ? v.replace(/viewBox="[^"]+"/, 'viewBox="' + (v.match(/data-tb="([^"]+)"/) || [])[1] + '"')
    : v
}
export const artCount = id => (ART && ART[id] ? ART[id].length : 0)
export const getBody = () => BODY
