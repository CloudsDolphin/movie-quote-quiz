#!/usr/bin/env node
/**
 * 题库校验器
 * ---------------------------------------------------------------
 * 逐题核对 src/data/questionBank.json：
 *   · 题量是否为 200、id 是否唯一且连续
 *   · 每题是否有 4 个互不相同的选项、answerIndex 是否有效
 *   · 正确答案是否与 src/data/films.json 的主数据严格一致
 *   · 题干是否存在重复
 * 任何一项不通过即以非 0 退出码失败。
 * 运行：npm run check:bank
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')

const films = JSON.parse(readFileSync(resolve(ROOT, 'src/data/films.json'), 'utf8')).films
const bank = JSON.parse(readFileSync(resolve(ROOT, 'src/data/questionBank.json'), 'utf8'))

const filmByMovie = new Map(films.map((f) => [f.movie, f]))
const mainDirector = (film) => String(film.director || '').split('、')[0].trim()

const errors = []
const seenPrompts = new Set()

if (bank.questions.length !== 200) {
  errors.push(`题量应为 200，实际 ${bank.questions.length}`)
}

bank.questions.forEach((q, index) => {
  const where = `#${q.id ?? index + 1} ${q.type}`
  if (q.id !== index + 1) errors.push(`${where}: id 不连续（应为 ${index + 1}）`)
  if (!q.question || !q.question.trim()) errors.push(`${where}: 题干为空`)
  if (seenPrompts.has(q.question)) errors.push(`${where}: 题干重复 —— ${q.question}`)
  seenPrompts.add(q.question)

  if (!Array.isArray(q.options) || q.options.length !== 4) {
    errors.push(`${where}: 选项数量应为 4`)
    return
  }
  if (new Set(q.options.map(String)).size !== 4) {
    errors.push(`${where}: 存在重复选项 ${JSON.stringify(q.options)}`)
  }
  if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3) {
    errors.push(`${where}: answerIndex 非法 ${q.answerIndex}`)
    return
  }
  if (!q.explanation || !q.explanation.trim()) errors.push(`${where}: 缺少解析`)

  const answer = String(q.options[q.answerIndex])
  const film = filmByMovie.get(q.poster?.movie)
  if (!film) {
    errors.push(`${where}: 关联影片 ${q.poster?.movie} 不在 films.json 中`)
    return
  }

  switch (q.type) {
    case 'quote': {
      const matched = (film.quotes || []).some((item) => q.question.includes(item.text))
      if (!matched) errors.push(`${where}: 题干台词不属于《${film.movie}》`)
      if (answer !== film.movie) errors.push(`${where}: 正确答案应为《${film.movie}》，实际 ${answer}`)
      break
    }
    case 'director': {
      if (answer !== mainDirector(film)) {
        errors.push(`${where}: 正确答案应为 ${mainDirector(film)}，实际 ${answer}`)
      }
      if (!q.question.includes(film.movie)) errors.push(`${where}: 题干影片与主数据不符`)
      break
    }
    case 'year': {
      if (answer !== `${film.year}年`) {
        errors.push(`${where}: 正确答案应为 ${film.year}年，实际 ${answer}`)
      }
      break
    }
    case 'sameDirector': {
      const target = q.question.match(/《(.+?)》/)?.[1]
      const targetFilm = filmByMovie.get(target)
      if (!targetFilm) {
        errors.push(`${where}: 题干影片《${target}》不存在`)
        break
      }
      const answerFilm = filmByMovie.get(answer)
      if (!answerFilm) {
        errors.push(`${where}: 答案影片 ${answer} 不存在`)
        break
      }
      if (mainDirector(answerFilm) !== mainDirector(targetFilm)) {
        errors.push(`${where}: ${answer} 与《${target}》导演不同`)
      }
      if (answer === target) errors.push(`${where}: 答案不能是题干影片本身`)
      break
    }
    default:
      errors.push(`${where}: 未知题型 ${q.type}`)
  }
})

const stats = bank.questions.reduce((acc, q) => {
  acc[q.type] = (acc[q.type] || 0) + 1
  return acc
}, {})

if (errors.length) {
  console.error(`✗ 校验失败，共 ${errors.length} 处问题：`)
  errors.slice(0, 40).forEach((e) => console.error('  - ' + e))
  process.exit(1)
}

console.log('✓ 题库校验通过')
console.log(`  题目总数：${bank.questions.length}`)
console.log(`  题型分布：${JSON.stringify(stats)}`)
console.log(`  覆盖影片：${new Set(bank.questions.map((q) => q.poster.movie)).size} 部`)
console.log(`  难度分布：${JSON.stringify(
  bank.questions.reduce((acc, q) => {
    acc[q.difficulty] = (acc[q.difficulty] || 0) + 1
    return acc
  }, {})
)}`)
