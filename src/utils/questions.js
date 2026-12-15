import questionBank from '../data/questionBank.json'

import { TOTAL_QUESTIONS } from './constants.js'

/** 题库中结构完整的题目 */
export const ALL_QUESTIONS = (questionBank.questions || []).filter(
  (item) =>
    item &&
    item.id &&
    item.question &&
    Array.isArray(item.options) &&
    item.options.length > 1 &&
    Number.isInteger(item.answerIndex)
)

/** 题库元信息，用于开始页展示 */
export const BANK_META = {
  version: questionBank.version,
  total: questionBank.total,
  types: questionBank.types,
  filmCount: new Set(ALL_QUESTIONS.map((item) => item.poster?.movie).filter(Boolean)).size
}

/** Fisher-Yates 洗牌，返回新数组 */
export function shuffle(list) {
  const result = [...list]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 随机抽取不重复的题目
 * @param {number} count 需要抽取的题目数量
 * @returns {Array}
 */
export function pickQuestions(count = TOTAL_QUESTIONS) {
  return shuffle(ALL_QUESTIONS).slice(0, Math.min(count, ALL_QUESTIONS.length))
}
