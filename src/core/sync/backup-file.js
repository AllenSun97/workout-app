/* 備份檔：把全部紀錄存成一個 .json 檔（匯入在 merge.js 的 restoreFrom） */
import { toast } from '../state.js'
import { isoD } from '../lib.js'
import { snap } from './merge.js'
export async function bkExport() {
  const name = 'fitlog-' + isoD(Date.now()) + '.json',
    blob = new Blob([JSON.stringify(snap())], { type: 'application/json' })
  if (window.claude && window.claude.use) {
    let dl = null
    try {
      dl = await window.claude.use('downloads')
    } catch (e) {}
    if (dl) {
      try {
        await dl.save({ filename: name, data: JSON.stringify(snap()) })
        toast('已存成備份檔')
      } catch (e) {
        if (!e || e.code !== 'declined') toast('這裡存不了檔案，請改用網址版')
      }
      return
    }
  }
  try {
    const f = new File([blob], name, { type: 'application/json' })
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: '健身紀錄備份' })
      return
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(a.href)
    a.remove()
  }, 1000)
}
