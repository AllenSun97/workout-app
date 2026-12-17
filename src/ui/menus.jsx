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
import { useContext } from 'react'
import { GlassPopupAnchor, GlassPopupContext } from '@/components/liquid-glass/glass-popup'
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

/* 平的「加入範本」膠囊，但裡面仍放玻璃錨點：選單的玻璃要從按鈕「長」出來，
   少了錨點選單會整片透明、看起來像沒打開（12/17 Allen 回報）。按鈕自己的玻璃用 CSS 藏起來，保持平的樣子 */
function AddbTrigger() {
  const popup = useContext(GlassPopupContext)
  return (
    <GlassMenuTrigger asChild>
      <button type="button" className="addb" data-glass-host="">
        {popup ? <GlassPopupAnchor popup={popup} /> : null}
        <span>加入範本</span>
      </button>
    </GlassMenuTrigger>
  )
}

/* 部位頁建議動作的「加入範本」 */
export function SugAddMenu({ e }) {
  const ts = S.profile.tpls.filter(t => !t.sample).sort(byLast)
  return (
    <GlassMenu>
      {/* 平的淡色膠囊（跟原本一樣），不用玻璃按鈕：卡片裡一排凸起的玻璃膠囊太搶眼 */}
      <AddbTrigger />
      <GlassMenuContent align="end">
        <Title>把「{e.n}」加入…</Title>
        {ts.map(t => (
          <GlassMenuItem key={t.id} onSelect={() => sugAdd(e.id, t.id)}>
            <Ic n="tpl" />
            {t.name}
          </GlassMenuItem>
        ))}
        {ts.length ? <GlassMenuSeparator /> : null}
        <GlassMenuItem onSelect={() => sugAdd(e.id, null)}>
          <Ic n="plus" />
          新範本
        </GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  )
}
