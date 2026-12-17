import { S, UI, render, route, toast } from './state.js'
import { flipY } from '../ui/motion/rows.js'
import { DAY, VK, VOL, VST, balance, enough, recovery, vstat, wIn, weekVol } from './analysis.js'
import { RM, byLast, canE1, e1rm, exById, fmtD, fmtKg, unit } from './lib.js'
import { LIB, M, MK } from './data.js'
/* 教練問答（只在 Claude 裡打開時能用） */
export const CHK = 'fitlog.chat'
export let CHAT = []
try {
  CHAT = JSON.parse(localStorage.getItem(CHK) || '[]')
} catch (e) {}
export const saveChat = () => {
  CHAT = CHAT.slice(-40)
  try {
    localStorage.setItem(CHK, JSON.stringify(CHAT))
  } catch (e) {}
}
export let SAMPLE
export const chat = () => CHAT
export const sample = () => SAMPLE
export function clearChat() {
  CHAT = []
  saveChat()
}
export async function initSample() {
  try {
    SAMPLE = window.claude && window.claude.use ? await window.claude.use('sample') : null
  } catch (e) {
    SAMPLE = null
  }
  render()
}
export const QS = [
  '我近兩週哪個部位練不夠？怎麼補？',
  '我哪個動作卡關了？下次該加重還是加次數？',
  '依恢復狀況，今天練什麼最好？',
  '幫我把最常用的範本壓到 45 分鐘內',
  '我的推拉和前後腿平衡嗎？',
]
export const RULES = `你是專業健身教練，也是運動科學博士，在使用者的健身記錄 app 裡回答問題。
回答方式：
・繁體中文、台灣用語。先講結論，再給理由。全文約 150 字內，除非使用者要求詳細。
・一定要給具體數字：組數、次數、重量（kg）、休息秒數或天數。
・只根據 <資料> 判斷；資料不足就直說，並說明要多記錄什麼。
・建議動作時用 <資料> 的 library 裡的中文名，方便使用者在 app 裡找到。
・不要用 Markdown 符號（不要 **、#、表格）。條列用「・」開頭，用換行分段。
安全：
・提到胸痛、胸悶、暈眩、呼吸困難：請他立刻停止運動，必要時就醫或撥打 119。
・關節或肌肉疼痛、麻木、刺痛，或疼痛超過 10 分裡的 3 分：先停做會痛的動作，請物理治療師或醫師評估，不做診斷。
・不給藥物、補充劑劑量（蛋白質除外）或極端節食建議。蛋白質建議每公斤體重每天 1.6–2.2 公克。
實證守則：
・每個肌群每週 10–20 個有效組（接近力竭、5 下以上）效果最好；新手 10 組左右就夠。
・同一次訓練同一肌群超過約 10 組，效益遞減，分到兩天練較好。
・每個肌群每週至少練 2 次。
・漸進超負荷用雙重進步法：所有組都做到次數範圍上限再加重（上肢約 +2.5 kg、下肢約 +5 kg、啞鈴 +2 kg）。
・大型複合動作休息 2–3 分鐘，孤立動作 1–2 分鐘。
・同一肌群大量訓練後間隔 48–72 小時；離心為主或新動作會更痠。
・拉與推的組數約 1：1；股四頭與腿後組數比不超過約 1.5。`
export function coachData() {
  const p = S.profile,
    v = weekVol(),
    rec = recovery(),
    now = Date.now()
  const e1 = {}
  S.workouts
    .filter(w => w.start >= now - 90 * DAY)
    .slice()
    .reverse()
    .forEach(w =>
      w.ex.forEach(x => {
        const e = exById(x.id)
        if (!canE1(e)) return
        const b = Math.max(0, ...x.sets.map(s => e1rm(x.id, s)))
        if (!b) return
        ;(e1[e.n] = e1[e.n] || []).push(fmtD(w.start) + ' ' + Math.round(b))
      }),
    )
  const tp = p.tpls.slice().sort(byLast)
  return {
    today: fmtD(now),
    profile: {
      bodyweight_kg: p.bw || '未填',
      goal: p.goal || '未填',
      experience: p.yrs || '未填',
      injuries: p.inj || '無',
    },
    workouts_last_28_days: wIn(28)
      .slice(0, 24)
      .map(w => ({
        date: fmtD(w.start),
        minutes: Math.round(((w.end || w.start) - w.start) / 6e4),
        exercises: w.ex.map(x => {
          const e = exById(x.id)
          return (
            e.n +
            '：' +
            x.sets
              .map(s =>
                s.kg !== '' && +s.kg > 0
                  ? `${s.r}${e.u === 's' ? '秒' : ''}×${fmtKg(s.kg)}kg`
                  : `${s.r}${unit(e)}`,
              )
              .join('、')
          )
        }),
      })),
    weekly_effective_sets: enough()
      ? VK.map(
          m =>
            `${M[m]} ${fmtKg(Math.round(v[m] * 10) / 10)} 組（建議 ${VOL[m][0]}–${VOL[m][1]}，${VST[vstat(m, v[m])]}）`,
        )
      : '近兩週少於 2 次訓練，資料不足',
    recovery: MK.filter(m => rec[m].pct < 100).map(
      m => `${M[m]} ${rec[m].pct}%，約 ${rec[m].left} 小時後恢復`,
    ),
    balance_4_weeks: (balance() || []).map(
      b => `${b.n}：${b.v}（${b.s === 'ok' ? 'OK' : '需要調整'}）`,
    ),
    e1rm_trend_90_days: e1,
    templates: tp.slice(0, 8).map(t => ({
      name: t.name,
      last_used: t.last ? fmtD(t.last) : '沒用過',
      exercises: t.ex.map(x => `${exById(x.id).n} ${x.sets.length}組×${x.sets[0]?.r || ''}`),
    })),
    active_workout: S.active
      ? { name: S.active.name, exercises: S.active.ex.map(x => exById(x.id).n) }
      : null,
    library: LIB.map(e => `${e.n}（${e.p.map(m => M[m]).join('/')}）`).join('、'),
  }
}
export async function coachAsk(q) {
  q = (q || '').trim()
  if (!q || UI.busy) return
  if (!SAMPLE) {
    toast('教練目前無法使用')
    return
  }
  CHAT.push({ r: 'u', t: q })
  const a = { r: 'a', t: '' }
  CHAT.push(a)
  UI.busy = true
  UI.cq = ''
  /* 問題和「思考中」泡泡淡入往上浮，下面的建議問題和輸入框滑到新位置 */
  const row = !!document.querySelector('#main .qs.qr')
  flipY(CQ, render)
  if (!RM()) {
    document.querySelectorAll('#main .msg').forEach((m, k, l) => {
      if (k >= l.length - 2)
        m.animate(
          [
            { opacity: 0, translate: '0 8px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 240, delay: (k - l.length + 2) * 70, easing: 'ease-out', fill: 'backwards' },
        )
    })
    const qs = document.querySelector('#main .qs')
    if (qs && !row)
      qs.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
  }
  scrollChat()
  const prior = CHAT.slice(0, -2),
    hist = []
  prior.forEach((m, i) => {
    if (!m.t || m.err) return
    if (m.r === 'u' && (!prior[i + 1] || prior[i + 1].err || !prior[i + 1].t)) return
    hist.push({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t })
  })
  hist.splice(0, Math.max(0, hist.length - 8))
  hist.push({ role: 'user', content: q })
  while (hist.length && hist[0].role !== 'user') hist.shift()
  hist[hist.length - 1] = {
    role: 'user',
    content:
      RULES + '\n\n<資料>\n' + JSON.stringify(coachData()) + '\n</資料>\n\n使用者的問題：' + q,
  }
  try {
    const res = await SAMPLE(hist, {
      cache: false,
      onText: ({ text }) => {
        if (a.t === text) return
        flipY(
          CQ,
          () => {
            a.t = text
            render()
          },
          200,
        )
      },
    })
    a.t = (res && res.text) || a.t || '（沒有回答）'
    if (res && res.truncated) a.t += '\n（回答太長，後面被截掉了）'
  } catch (e) {
    a.err = true
    const c = e && e.code
    if (c === 'not_granted') {
      UI.denied = true
      a.t = '你沒有允許這個頁面詢問 Claude，所以教練問答關閉了。重新整理頁面可以再選一次。'
    } else if (c === 'rate_limited') a.t = '問得有點快，請過一分鐘再試。'
    else a.t = '教練暫時沒有回應，請稍後再試。'
    if (e && e.text) a.t = e.text + '\n\n' + a.t
  }
  UI.busy = false
  saveChat()
  flipY(CQ, render)
  scrollChat()
}
const CQ = ['#main .qs', '#main .comp', '#main .sync']
export function scrollChat() {
  requestAnimationFrame(() => {
    if (route() !== 'coach') return
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  })
}
