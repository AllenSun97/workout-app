/* 按鈕動作：教練聊天 */
import { S, UI, ask, render } from '../state.js'
import { $, byLast } from '../lib.js'
import { QS, clearChat, coachAsk } from '../coach.js'

export const coachActions = {
  cq: d => {
    let q = QS[+d.i]
    if (+d.i === 3) {
      const t = S.profile.tpls.slice().sort(byLast)[0]
      if (t) q = `幫我把「${t.name}」這個範本壓到 45 分鐘內`
    }
    coachAsk(q)
  },
  csend: () => {
    const n = $('#cin')
    coachAsk(n ? n.value : UI.cq)
  },
  chatclr: async () => {
    if (
      (await ask('清除對話？', '教練的對話紀錄會刪除，訓練紀錄不受影響。', [
        ['清除', 'danger'],
        ['取消'],
      ])) !== 0
    )
      return
    if (UI.busy) return
    clearChat()
    render()
  },
}
