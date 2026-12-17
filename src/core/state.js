import { fresh } from './data.js'
/* 全域狀態：資料（S）、畫面狀態（UI）、面板堆疊（ST）。改完呼叫 render()，React 會重畫 */

export const S = Object.assign(fresh(), {
  mode: 'local',
  uid: null,
  db: null,
  note: '只存在這台裝置的瀏覽器',
})
export const UI = { day: null, L: null }
export const CK = 'fitlog.v1'
/* 面板堆疊：每一層是一個函式，回傳 {title, body, foot, left, right, cur, page} */
export const ST = []

export let version = 0
export const subs = new Set()
export const subscribe = fn => {
  subs.add(fn)
  return () => subs.delete(fn)
}
export const getVersion = () => version
export function render() {
  /* 要換頁的話，先讓過場拍下舊頁（App 掛上後才有） */
  host.beforeRender && host.beforeRender()
  version++
  subs.forEach(fn => fn())
}
export const renderSheet = render

/* 畫面更新後才做的事（捲動、聚焦），App 在每次畫完時執行 */
export const after = []
export const afterRender = fn => {
  after.push(fn)
  render()
}
export function flushAfter() {
  while (after.length) {
    try {
      after.shift()()
    } catch (e) {
      console.error(e)
    }
  }
}

export function openSheet(fn) {
  ST.push(fn)
  render()
}
/* 把整疊換成新的一層（存檔後直接看結果） */
export function replaceSheet(fn) {
  ST.length = 0
  ST.push(fn)
  UI.shRep = true
  render()
}
/* 關掉表單前可以攔下來問一聲（回傳 true 表示已攔下，不要關） */
export const closeGuards = []
export const guardClose = () => closeGuards.some(g => g())
export function closeSheet() {
  if (guardClose()) return
  ST.pop()
  render()
}

/* 範本：新增中的草稿（UI.draft）還沒儲存，不在 S.profile.tpls 裡；找範本都走這裡 */
export const findTpl = id =>
  (UI.draft && UI.draft.id === id && UI.draft) || S.profile.tpls.find(t => t.id === id)
export const ROUTES = ['train', 'log', 'plans', 'recovery', 'coach', 'workout']
export function route() {
  let r = location.hash.slice(1) || 'train'
  if (!ROUTES.includes(r)) r = 'train'
  if (r === 'workout' && !S.active) r = 'train'
  return r
}

/* 對話框、提示、轉盤由 React 元件提供；元件掛上前呼叫會被忽略 */
export const host = {
  toast: () => {},
  dismissToasts: () => {},
  ask: async () => -1,
  wheelPick: async () => null,
  beforeRender: null,
}
export const toast = (t, ms, icon) => host.toast(t, ms, icon)
export const dismissToasts = () => host.dismissToasts()
export const ask = (title, text, btns) => host.ask(title, text, btns)
export const wheelPick = (sec, anc) => host.wheelPick(sec, anc)
