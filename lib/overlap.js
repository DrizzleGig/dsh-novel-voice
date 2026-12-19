// 任意连续 20 字中必有一个从 10 的倍数开始的完整 10 字片段。
// 每 10 字建一个紧凑索引，候选仍用原文逐字确认，避免长篇尾部漏检。
import { LIMITS } from './consts.js'

function signature(text, start, width) {
  let key = 0
  for (let i = start; i < start + width; i++) key = Math.imul(key, 31) + text.charCodeAt(i)
  return (key >>> 0) || 1
}

function indexSource(text, stride) {
  const size = Math.max(2, 2 ** Math.ceil(Math.log2(2 * text.length / stride)))
  const keys = new Uint32Array(size)
  function slot(key) {
    let i = key & (size - 1)
    while (keys[i] && keys[i] !== key) i = (i + 1) & (size - 1)
    return i
  }
  for (let i = 0; i + stride <= text.length; i += stride) {
    const key = signature(text, i, stride)
    keys[slot(key)] = key
  }
  return { text, has: key => keys[slot(key)] === key }
}

export function buildOverlapIndex(sources) {
  const len = LIMITS.overlapChars
  const stride = Math.floor(len / 2)
  const works = (sources ?? []).filter(source => source?.text?.length >= len)
    .map(source => indexSource(source.text, stride))
  const indexed = works.reduce((n, work) => n + work.text.length - len + 1, 0)
  return { len, stride, works, indexed, sampled: false }
}

export function findOverlap(text, index) {
  if (!index?.works?.length) return []
  const { len, stride, works } = index
  const body = String(text ?? '')
  // 每部作品只需记住最近一次可能匹配的片段。
  const last = new Int32Array(works.length).fill(-stride)
  const hits = []
  let lastEnd = -1
  for (let i = 0; i + len <= body.length; i += 1) {
    if (i < lastEnd) continue
    const from = i === 0 || i === lastEnd ? i : i + stride - 1
    for (let j = from; j < i + stride; j++) {
      const key = signature(body, j, stride)
      for (let k = 0; k < works.length; k++) if (works[k].has(key)) last[k] = j
    }
    if (!works.some((work, k) => last[k] >= i && work.text.includes(body.slice(i, i + len)))) continue
    hits.push({ start: i, end: i + len, quote: body.slice(i, i + len) })
    lastEnd = i + len
    if (hits.length >= 8) break
  }
  return hits
}
