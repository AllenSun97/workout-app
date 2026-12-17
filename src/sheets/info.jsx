/* 詳細頁：肌群、動作、資料來源 */
import { S } from '../core/state.js'
import { EQ, M } from '../core/data.js'
import { VOL, VST, dose, enough, recovery, sugFor, vstat, wIn, weekVol } from '../core/analysis.js'
import { ago, bestOf, bestSet, canE1, exById, fmtD, fmtKg, fmtSet, lastOf } from '../core/lib.js'
import { restFor } from '../core/data.js'
import { artCount, artSvg } from '../core/assets.js'
import { BodySvg, ExBody, Svg, Thumb } from '../ui/bits.jsx'
import { SugRow } from '../views/Body.jsx'

const r1 = v => fmtKg(Math.round(v * 10) / 10)

export function shMus(m) {
  const v = weekVol(),
    rec = recovery()[m],
    ok = enough(),
    st = ok ? vstat(m, v[m]) : 'na',
    r = VOL[m]
  const cls = x => (x === m ? 'p' : '')
  const used = {}
  wIn(28).forEach(w =>
    w.ex.forEach(x => {
      const e = exById(x.id)
      if (e.p.includes(m) || e.s.includes(m)) used[x.id] = (used[x.id] || 0) + x.sets.length
    }),
  )
  const ul = Object.keys(used).sort((a, b) => used[b] - used[a])
  const sug = sugFor(m, 4)
  return {
    title: M[m],
    page: true,
    body: (
      <>
        <div className="card mrow">
          <div className="bodies bsm">
            <figure>
              <BodySvg side="f" cls={cls} />
            </figure>
            <figure>
              <BodySvg side="b" cls={cls} />
            </figure>
          </div>
          <div>
            {r ? (
              <>
                <div className="ml">每週有效組數</div>
                <b className="num" style={{ fontSize: 23 }}>
                  {r1(v[m])}
                </b>{' '}
                <span className="mute">
                  ／ 建議 {r[0] ? r[0] + '–' : '最多 '}
                  {r[1]}
                </span>
                <div style={{ marginTop: 4 }}>
                  <span className={'st ' + st}>{ok ? VST[st] : '資料不足'}</span>
                </div>
              </>
            ) : (
              <div className="ml">這個肌群沒有每週組數建議，跟著其他動作一起練到就好。</div>
            )}
            <div className="ml">恢復</div>
            <b
              style={{
                color: `var(${rec.pct >= 100 ? '--s-ok' : rec.pct >= 60 ? '--s-mid' : '--s-low'})`,
              }}
            >
              {rec.pct >= 100 ? '已恢復' : rec.pct + '%，約 ' + rec.left + ' 小時'}
            </b>
            {rec.last ? <div className="ml">上次練到：{ago(rec.last)}</div> : null}
          </div>
        </div>
        {m === 'fdelt' ? (
          <p className="mute" style={{ fontSize: 13, margin: 'var(--space-s) 4px 0' }}>
            肩膀前束在各種推的動作裡都會練到，通常不必另外加。
          </p>
        ) : null}
        {ul.length ? (
          <>
            <div className="h2">
              <h2>近 4 週練到它的動作</h2>
            </div>
            <div className="card" style={{ paddingBlock: 4 }}>
              {ul.slice(0, 5).map(id => {
                const e = exById(id)
                return (
                  <div className="sug" style={{ margin: 'var(--space-xs) 0' }} key={id}>
                    <button
                      className="tb"
                      data-act="exinfo"
                      data-id={id}
                      aria-label={`${e.n} 動作說明`}
                    >
                      <Thumb e={e} />
                    </button>
                    <div className="t">
                      <b>{e.n}</b>
                      <span>
                        {used[id]} 組 · {e.p.includes(m) ? '主要' : '輔助'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        ) : null}
        <div className="h2">
          <h2>建議動作</h2>
        </div>
        <div className="card" style={{ paddingTop: 6 }}>
          {sug.length ? (
            sug.map(e => <SugRow e={e} key={e.id} />)
          ) : (
            <p className="mute">動作庫裡沒有以這個肌群為主的動作。</p>
          )}
        </div>
      </>
    ),
  }
}

/* 動作說明：起始／結束插圖、肌群、自己的數字 */
export function shEx(id) {
  const e = exById(id),
    a0 = artSvg(id, 0),
    a1 = artSvg(id, 1)
  const b = canE1(e) ? bestOf(id) : null,
    l = lastOf(id),
    cnt = S.workouts.filter(w => w.ex.some(x => x.id === id)).length
  let top = null
  S.workouts.forEach(w =>
    w.ex.forEach(x => {
      if (x.id === id && x.sets.length) {
        const bs = bestSet(x.sets)
        if (
          !top ||
          (+bs.kg || 0) > (+top.kg || 0) ||
          ((+bs.kg || 0) === (+top.kg || 0) && (+bs.r || 0) > (+top.r || 0))
        )
          top = bs
      }
    }),
  )
  const rt = restFor(e)
  return {
    title: e.n,
    page: true,
    body: (
      <>
        {a0 ? (
          artCount(id) < 2 ? (
            <div className="exart one" aria-hidden="true">
              <Svg className="fr" html={a0} />
            </div>
          ) : (
            <div className="exart" aria-hidden="true">
              <Svg className="fr" html={a0 + '<span class="n">1</span>'} />
              <Svg className="fr" html={a1 + '<span class="n">2</span>'} />
            </div>
          )
        ) : null}
        <p className="exen">
          {e.en || '自訂動作'} · {EQ[e.eq] || ''}
          {e.u === 's' ? ' · 以秒計' : ''}
        </p>
        <div className="card mrow">
          <div className="bodies bsm">
            <figure>
              <ExBody e={e} side="f" />
              <figcaption>正面</figcaption>
            </figure>
            <figure>
              <ExBody e={e} side="b" />
              <figcaption>背面</figcaption>
            </figure>
          </div>
          <div>
            <div className="ml">
              <i style={{ background: 'var(--vlow2)' }} />
              主要肌群
            </div>
            <b>{e.p.map(m => M[m]).join('、')}</b>
            {e.s.length ? (
              <>
                <div className="ml">
                  <i style={{ background: 'var(--vlow)' }} />
                  輔助肌群
                </div>
                <div>{e.s.map(m => M[m]).join('、')}</div>
              </>
            ) : null}
            <div className="ml">建議</div>
            <div style={{ whiteSpace: 'nowrap' }}>{dose(e)}</div>
            <div>休息 {rt >= 120 && rt % 60 === 0 ? rt / 60 + ' 分鐘' : rt + ' 秒'}</div>
          </div>
        </div>
        <div className="card three">
          <div>
            <b>{cnt}</b>
            <span>做過次數</span>
          </div>
          <div>
            <b>
              {b ? fmtKg(Math.round(b.v * 2) / 2) : top ? fmtSet(top, e).replace(' × ', '×') : '–'}
            </b>
            <span>{b ? '估計 1RM（kg）' : '最佳一組'}</span>
          </div>
          <div>
            <b>{l ? ago(l.w.start).replace(' 天前', '天') : '–'}</b>
            <span>上次</span>
          </div>
        </div>
        {l ? (
          <p className="mute" style={{ margin: 'var(--space-m) 4px 0', fontSize: 14 }}>
            上次 {fmtD(l.w.start)}：{l.sets.map(s => fmtSet(s, e)).join('、')}
          </p>
        ) : null}
      </>
    ),
  }
}

const MIT = `MIT License

Copyright (c) 2022 ELABBASSI Hicham

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`

export function shSrc() {
  return {
    title: '資料來源與算法',
    page: true,
    body: (
      <div className="src">
        <h4>動作插圖</h4>
        <p>
          Open Exercise Art，作者 Alex Mollard，CC BY-SA 4.0
          授權（creativecommons.org/licenses/by-sa/4.0）。原始專案：github.com/AlexMollard/Open-Exercise-Art。插圖由
          AI 生成，再經作者審閱。本 App
          做了裁切，並把線條改成配合淺色、深色模式的單色；少數動作沒有對應的圖，改用最接近的動作圖。
        </p>
        <h4>人體肌肉圖</h4>
        <p>react-native-body-highlighter，作者 ELABBASSI Hicham，MIT 授權。授權全文如下。</p>
        <pre>{MIT}</pre>
        <h4>每週組數建議</h4>
        <p>
          參考肌肥大訓練量的劑量反應研究（Schoenfeld 等，2017 統合分析）與常見的每週 10–20
          組建議。每個人不同，只是起點。
        </p>
        <h4>估計 1RM</h4>
        <p>
          Epley 公式：重量 ×（1 ＋ 次數 ÷ 30），只算複合動作、10
          下以內的組。徒手動作用體重乘上比例估算（例如伏地挺身約 65%）。
        </p>
        <h4>恢復估算</h4>
        <p>
          每組累積疲勞，依肌群以 48–72 小時的時間常數消退；離心為主的動作 ×1.25；累積滿 28
          天紀錄後，4 週沒做過的動作 ×1.5；每個動作最多算 12 組。剩下的恢復時間約 1 小時 = 1%。
        </p>
        <h4>教練問答</h4>
        <p>由 Claude 根據你的紀錄產生，只供參考，不能取代醫師或物理治療師。</p>
      </div>
    ),
  }
}
