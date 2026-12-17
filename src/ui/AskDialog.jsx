/* ---------- 確認對話框：GlassDialog 的 alert ---------- */
import { useEffect, useState } from 'react'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  createAlertDialogController,
} from '@/components/liquid-glass/glass-dialog'
import { host } from '../core/state.js'
export function Ask() {
  const [ctl] = useState(() => createAlertDialogController()),
    [q, setQ] = useState(null)
  useEffect(() => {
    host.ask = async (title, text, btns) => {
      setQ({ title, text, btns })
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      const res = await ctl.open(),
        v = res && res.returnValue
      return v != null && v !== '' && !isNaN(+v) ? +v : -1
    }
  }, [ctl])
  return (
    <GlassDialog alert controller={ctl}>
      <GlassDialogContent tint={0.88} className="ask">
        <GlassDialogTitle>{q ? q.title : ''}</GlassDialogTitle>
        {q && q.text ? (
          <GlassDialogDescription>
            <span dangerouslySetInnerHTML={{ __html: q.text }} />
          </GlassDialogDescription>
        ) : null}
        <GlassDialogFooter stack>
          {q
            ? q.btns
                .map((b, i) => [b, i])
                .reverse()
                .map(([b, i]) => (
                  <GlassDialogClose
                    key={i}
                    value={String(i)}
                    variant={b[1] === 'danger' ? 'destructive' : 'quiet'}
                    className={b[1] === 'dark' ? 'dark' : b[1] === 'danger' ? 'warn' : ''}
                  >
                    {b[0]}
                  </GlassDialogClose>
                ))
            : null}
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
