// 存檔格式要跟原本的 App 一樣：同一個 localStorage 鍵（fitlog.v1），讀進來再存回去，紀錄一筆都不能變
import { test } from 'node:test'
import assert from 'node:assert/strict'

const mem = new Map()
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: k => mem.delete(k),
}

const legacy = {
  profile: {
    tpls: [],
    custom: [{ id: 'c1', n: 'Test Move', eq: 'db', p: ['chest'], s: [] }],
    del: [],
    sv: 0,
  },
  active: null,
  activeT: 0,
  workouts: [
    {
      id: 'w1',
      name: '推日',
      start: 1765900000000,
      end: 1765903000000,
      tpl: null,
      ex: [{ id: 'bench', block: 0, sets: [{ r: 8, kg: 60, rest: 90, done: true }] }],
    },
  ],
}

test('reads and writes the same fitlog.v1 record as the original app', async () => {
  mem.set('fitlog.v1', JSON.stringify(legacy))
  const { CK, S } = await import('../src/core/state.js')
  const { loadCache, cache } = await import('../src/core/storage.js')
  assert.equal(CK, 'fitlog.v1')
  loadCache()
  assert.deepEqual(S.workouts, legacy.workouts)
  assert.equal(S.profile.custom[0].n, 'Test Move')
  cache()
  const back = JSON.parse(mem.get('fitlog.v1'))
  assert.deepEqual(Object.keys(back).sort(), ['active', 'activeT', 'profile', 'workouts'])
  assert.deepEqual(back.workouts, legacy.workouts)
  assert.ok(
    back.profile.tpls.some(t => t.sample),
    'starter templates are added back, as in the original app',
  )
})
