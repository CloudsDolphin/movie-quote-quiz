import { STORAGE_KEY } from './constants.js'

/**
 * 读取历史最高分（刷新页面后依然保留）
 * @returns {number}
 */
export function readBestScore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const value = Number.parseInt(raw ?? '', 10)
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    // 隐私模式或存储被禁用时降级处理
    return 0
  }
}

/**
 * 写入历史最高分
 * @param {number} score
 */
export function writeBestScore(score) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(score))
  } catch {
    // 忽略存储失败，不影响游戏进行
  }
}
