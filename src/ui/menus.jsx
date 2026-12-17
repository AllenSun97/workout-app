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
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { useLayoutEffect, useRef } from 'react'
import { S, UI } from '../core/state.js'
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
                      location.hash = 'plans'
                    }}
                  >
                    看全部範本
                  </GlassMenuItem>
                </GlassMenuSubContent>
              </GlassMenuSub>
            ) : (
              <GlassMenuItem
                onSelect={() => {
                  location.hash = 'plans'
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

/* 範本下拉選單：用 Liquid Glass 的 GlassSelect（12/17 Allen：「加入範本 跟 從範本開始 用liquid glass的select好了」）。
   選完就做事、不留選取值，所以按鈕上永遠是「加入範本／從範本開始」。看得到的標籤藏起來（.gsel），留給讀屏 */
const Opt = ({ children }) => <span className="selopt">{children}</span>

/* 部位頁建議動作的「加入範本」 */
export function SugAddMenu({ e }) {
  const ts = S.profile.tpls.filter(t => !t.sample).sort(byLast)
  const options = [
    ...ts.map(t => ({ value: t.id, label: <Opt>{t.name}</Opt> })),
    { value: '__new', label: <Opt>＋ 新範本</Opt> },
  ]
  return (
    <GlassSelect
      className="gsel gsel-add"
      label={`把「${e.n}」加入範本`}
      placeholder="加入範本"
      options={options}
      value={null}
      onValueChange={v => {
        if (v) sugAdd(e.id, v === '__new' ? null : v)
      }}
    />
  )
}

/* 首頁的「從範本開始」：直接選範本開始訓練；最後一項到範本頁看全部 */
export function TplStartSelect() {
  const tp = tplsUsed()
  const options = [
    ...tp.map(t => ({ value: t.id, label: <Opt>{t.name}</Opt> })),
    { value: '__all', label: <Opt>看全部範本</Opt> },
  ]
  return (
    <GlassSelect
      className="gsel gsel-start"
      label="從範本開始訓練"
      placeholder="從範本開始"
      options={options}
      value={null}
      onValueChange={v => {
        if (!v) return
        /* 等選單的玻璃收回去再換頁，不然選單還在收的時候整頁就被換掉 */
        setTimeout(() => (v === '__all' ? (location.hash = 'plans') : lplusPick(v)), 220)
      }}
    />
  )
}
