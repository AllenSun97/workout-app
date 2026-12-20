/* 選單：用 Liquid Glass 的 GlassMenu（按鈕的玻璃長成選單） */
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from '@/components/liquid-glass/glass-menu'
import { useLayoutEffect, useRef } from 'react'
import { S, UI } from '../core/state.js'
import { navigate } from '../core/nav.js'
import { byLast, exById, isoD, k2iso, tplsUsed } from '../core/lib.js'
import { exMenuPick, lplusPick, sugAdd, wMenuPick } from '../core/actions.js'
import { Ic } from './bits.jsx'

/* 尺寸跟原本的圓形按鈕（.ib）一樣，寫在 app.css 的 .gm */
const Trig = ({ label, icon, className = '' }) => (
  <GlassMenuTrigger aria-label={label} className={`gm ${className}`}>
    <Ic n={icon} />
  </GlassMenuTrigger>
)
const Title = ({ children }) => (
  <GlassMenuGroup>
    <GlassMenuLabel>{children}</GlassMenuLabel>
  </GlassMenuGroup>
)

/* 右上角＋：今天開始訓練；在紀錄頁選了過去的日子，就只留「補登」 */
export function PlusMenu({ today }) {
  const k = today ? null : UI.day,
    past = !!k && k2iso(k) < isoD(Date.now())
  const tp = tplsUsed()
  return (
    <GlassMenu>
      <Trig label="新增訓練" icon="plus" />
      <GlassMenuContent align="end">
        {past ? (
          <>
            <Title>{k.split('-').slice(1).join('/')} 的訓練</Title>
            <GlassMenuItem onSelect={() => lplusPick(null, k)}>
              <Ic n="hist" />
              補登訓練
            </GlassMenuItem>
          </>
        ) : (
          <>
            <Title>今天</Title>
            <GlassMenuItem onSelect={() => lplusPick('blank')}>
              <Ic n="bb" />
              開始空白訓練
            </GlassMenuItem>
            {tp.length ? (
              <GlassMenuSub>
                <GlassMenuSubTrigger>
                  <Ic n="tpl" />
                  從範本開始
                </GlassMenuSubTrigger>
                <GlassMenuSubContent>
                  {/* 範本多的時候只露 4 項半，其他往下滑（露半項讓人知道還有） */}
                  <div className="tplsc">
                    {tp.map(t => (
                      <GlassMenuItem key={t.id} onSelect={() => lplusPick(t.id)}>
                        {t.name}
                      </GlassMenuItem>
                    ))}
                  </div>
                  <GlassMenuSeparator />
                  <GlassMenuItem
                    onSelect={() => {
                      navigate('plans')
                    }}
                  >
                    看全部範本
                  </GlassMenuItem>
                </GlassMenuSubContent>
              </GlassMenuSub>
            ) : (
              <GlassMenuItem
                onSelect={() => {
                  navigate('plans')
                }}
              >
                <Ic n="tpl" />
                從範本開始
              </GlassMenuItem>
            )}
          </>
        )}
      </GlassMenuContent>
    </GlassMenu>
  )
}

/* 範本頁右上角＋：跟訓練、紀錄頁的＋同一個玻璃圓鈕（12/17 Allen），但不開選單，按下去直接進新增範本。
   選單鎖在關著（open={false}），按鈕上的 data-act 照原本的方式開新範本 */
export function NewTplBtn() {
  /* 它不會開選單，讀屏不要報成「選單按鈕」 */
  const ref = useRef(null)
  useLayoutEffect(() => {
    ref.current?.removeAttribute('aria-haspopup')
    ref.current?.removeAttribute('aria-expanded')
  })
  return (
    <GlassMenu open={false}>
      <GlassMenuTrigger ref={ref} aria-label="新增範本" className="gm" data-act="newtpl">
        <Ic n="plus" />
      </GlassMenuTrigger>
    </GlassMenu>
  )
}

/* 訓練中每個動作右邊的「⋯」 */
export function ExMenu({ i }) {
  const a = S.active,
    e = exById(a.ex[i].id)
  return (
    <GlassMenu>
      <Trig label="動作選項" icon="more" className="gmq" />
      <GlassMenuContent align="end">
        <Title>{e.n}</Title>
        <GlassMenuItem onSelect={() => exMenuPick(i, 'info')}>
          <Ic n="info" />
          動作說明
        </GlassMenuItem>
        <GlassMenuItem onSelect={() => exMenuPick(i, 'note')}>
          <Ic n="note" />
          筆記
        </GlassMenuItem>
        <GlassMenuItem disabled={i === 0} onSelect={() => exMenuPick(i, 'up')}>
          <Ic n="up" />
          上移
        </GlassMenuItem>
        <GlassMenuItem disabled={i === a.ex.length - 1} onSelect={() => exMenuPick(i, 'down')}>
          <Ic n="down" />
          下移
        </GlassMenuItem>
        <GlassMenuItem onSelect={() => exMenuPick(i, 'swap')}>
          <Ic n="swap" />
          更換動作
        </GlassMenuItem>
        <GlassMenuSeparator />
        <GlassMenuItem destructive onSelect={() => exMenuPick(i, 'del')}>
          <Ic n="trash" />
          刪除這個動作
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  )
}

/* 訓練頁左上角的「⋯」 */
export function WMenu() {
  return (
    <GlassMenu>
      <Trig label="訓練選項" icon="more" />
      <GlassMenuContent align="start">
        <Title>這次訓練</Title>
        <GlassMenuItem onSelect={() => wMenuPick('tpl')}>
          <Ic n="tpl" />
          存成範本
        </GlassMenuItem>
        <GlassMenuItem onSelect={() => wMenuPick('open')}>
          <Ic n="expand" />
          全部展開
        </GlassMenuItem>
        <GlassMenuSeparator />
        <GlassMenuItem destructive onSelect={() => wMenuPick('quit')}>
          <Ic n="trash" />
          放棄這次訓練
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  )
}

/* 部位頁建議動作的「加入範本」：小尺寸的玻璃選單按鈕（12/17 Allen：原本的下拉選單按鈕太大）。
   GlassSelect 固定 48px 高、不能改尺寸，所以改用 GlassMenu，按鈕尺寸寫在 app.css 的 .gm-add */
const Opt = ({ children }) => <span className="selopt">{children}</span>
export function SugAddMenu({ e }) {
  const ts = S.profile.tpls.filter(t => !t.sample).sort(byLast)
  return (
    <GlassMenu>
      <GlassMenuTrigger aria-label={`把「${e.n}」加入範本`} className="gm gm-add">
        加入範本
        <Ic n="down" />
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        <Title>加入範本</Title>
        <div className="tplsc">
          {ts.map(t => (
            <GlassMenuItem key={t.id} onSelect={() => sugAdd(e.id, t.id)}>
              <Opt>{t.name}</Opt>
            </GlassMenuItem>
          ))}
        </div>
        {ts.length ? <GlassMenuSeparator /> : null}
        <GlassMenuItem onSelect={() => sugAdd(e.id, null)}>
          <Ic n="plus" />
          新範本
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  )
}
