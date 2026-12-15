#!/usr/bin/env node
/**
 * 题库生成器
 * ---------------------------------------------------------------
 * 读取 src/data/films.json（人工核实的电影主数据），
 * 生成 src/data/questionBank.json：恰好 200 道带选项的选择题。
 *
 * 题型：
 *   1. quote        台词猜片名   「……」这句台词出自哪部电影？
 *   2. director     导演问答      《X》由哪位导演执导？
 *   3. year         年份问答      《X》首次上映于哪一年？
 *   4. sameDirector 同导演作品    以下哪部与《X》出自同一位导演之手？
 *
 * 全部使用固定随机种子，保证任何机器上生成结果完全一致。
 * 运行：npm run build:bank
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const FILMS_PATH = resolve(ROOT, 'src/data/films.json')
const OUT_PATH = resolve(ROOT, 'src/data/questionBank.json')

const TOTAL_QUESTIONS = 200
const OPTION_COUNT = 4

/** 固定种子的伪随机数生成器（mulberry32） */
function createRandom(seed) {
  let a = seed >>> 0
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const random = createRandom(20241215)

function shuffle(list) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function pick(list, count) {
  return shuffle(list).slice(0, count)
}

/** 取主导演（“周星驰、李力持” → “周星驰”），用于统一比对与出题 */
function mainDirector(film) {
  return String(film.director || '').split('、')[0].trim()
}

function buildOptions(correct, distractors) {
  const options = shuffle([correct, ...distractors])
  return { options, answerIndex: options.indexOf(correct) }
}

const films = JSON.parse(readFileSync(FILMS_PATH, 'utf8')).films
const mainDirectors = [...new Set(films.map(mainDirector).filter(Boolean))]
const years = [...new Set(films.map((f) => f.year).filter(Boolean))]

const quotes = []
const directors = []
const yearsPool = []
const sameDirectors = []

films.forEach((film) => {
  const poster = {
    movie: film.movie,
    year: film.year,
    director: film.director,
    actors: film.actors || []
  }

  ;(film.quotes || []).forEach((quote) => {
    const others = films.filter((f) => f.movie !== film.movie)
    const distractors = pick(
      others.map((f) => f.movie),
      OPTION_COUNT - 1
    )
    const { options, answerIndex } = buildOptions(film.movie, distractors)
    quotes.push({
      type: 'quote',
      typeLabel: '台词猜片',
      question: `「${quote.text}」这句经典台词，出自哪部电影？`,
      options,
      answerIndex,
      difficulty: film.difficulty || '中等',
      explanation: `${quote.note ? `【${quote.note}】` : ''}${film.explanation || ''}`,
      poster
    })
  })

  const correctDirector = mainDirector(film)
  if (correctDirector) {
    const directorDistractors = pick(
      mainDirectors.filter((d) => d !== correctDirector),
      OPTION_COUNT - 1
    )
    const { options, answerIndex } = buildOptions(correctDirector, directorDistractors)
    const coDirector = film.director.includes('、')
      ? `（与${film.director.split('、').slice(1).join('、')}联合执导）`
      : ''
    directors.push({
      type: 'director',
      typeLabel: '导演问答',
      question: `《${film.movie}》由哪位导演执导？`,
      options,
      answerIndex,
      difficulty: film.difficulty || '中等',
      explanation: `《${film.movie}》由${film.director}执导${coDirector}。${film.explanation || ''}`,
      poster
    })
  }

  if (film.year) {
    const yearDistractors = pick(
      years.filter((y) => y !== film.year),
      OPTION_COUNT - 1
    )
    const { options, answerIndex } = buildOptions(film.year, yearDistractors)
    yearsPool.push({
      type: 'year',
      typeLabel: '年份问答',
      question: `《${film.movie}》最早是哪一年上映的？`,
      options: options.map((o) => `${o}年`),
      answerIndex,
      difficulty: '简单',
      explanation: `《${film.movie}》上映于 ${film.year} 年，由${film.director}执导。`,
      poster
    })
  }

  const siblings = films.filter(
    (f) => f.movie !== film.movie && mainDirector(f) === correctDirector
  )
  if (siblings.length > 0) {
    const correctSibling = siblings[Math.floor(random() * siblings.length)].movie
    const others = films.filter(
      (f) => f.movie !== correctSibling && mainDirector(f) !== correctDirector
    )
    const distractors = pick(
      others.map((f) => f.movie),
      OPTION_COUNT - 1
    )
    const { options, answerIndex } = buildOptions(correctSibling, distractors)
    sameDirectors.push({
      type: 'sameDirector',
      typeLabel: '同导演作品',
      question: `以下哪部影片与《${film.movie}》出自同一位导演之手？`,
      options,
      answerIndex,
      difficulty: '困难',
      explanation: `《${film.movie}》与《${correctSibling}》的导演都是${film.director}。`,
      poster
    })
  }
})

/* ---------- 按题型配额抽取恰好 200 题 ---------- */
const quota = [
  { pool: quotes, count: 110 },
  { pool: directors, count: 38 },
  { pool: yearsPool, count: 28 },
  { pool: sameDirectors, count: 24 }
]

const selected = []
const leftovers = []

quota.forEach(({ pool, count }) => {
  const shuffled = shuffle(pool)
  selected.push(...shuffled.slice(0, count))
  leftovers.push(...shuffled.slice(count))
})

// 配额不足时，用剩余候选补齐
if (selected.length < TOTAL_QUESTIONS) {
  selected.push(...leftovers.slice(0, TOTAL_QUESTIONS - selected.length))
}
// 配额过多时，按类型顺序裁剪
const finalQuestions = selected.slice(0, TOTAL_QUESTIONS).map((q, index) => ({
  id: index + 1,
  ...q
}))

const questionBank = {
  version: '2.0.0',
  updatedAt: '2026-12-15',
  total: finalQuestions.length,
  types: finalQuestions.reduce((acc, q) => {
    acc[q.type] = (acc[q.type] || 0) + 1
    return acc
  }, {}),
  note: '由 scripts/build-question-bank.mjs 从 src/data/films.json 生成，请勿手工修改本文件。',
  questions: finalQuestions
}

writeFileSync(OUT_PATH, `${JSON.stringify(questionBank, null, 2)}\n`, 'utf8')

console.log(`✓ 已生成 ${OUT_PATH.replace(ROOT, '.')}`)
console.log(`  题目总数：${finalQuestions.length}`)
console.log(`  题型分布：${JSON.stringify(questionBank.types)}`)
console.log(`  候选池：台词 ${quotes.length} / 导演 ${directors.length} / 年份 ${yearsPool.length} / 同导演 ${sameDirectors.length}`)
