/** 全局常量：题量、分值、存储键等 */

export const TOTAL_QUESTIONS = 10
export const SCORE_PER_CORRECT = 10

/** localStorage 中保存历史最高分的键 */
export const STORAGE_KEY = 'movie-quote-quiz:best-score'

/** 难度标签对应的展示文案与样式类 */
export const DIFFICULTY_META = {
  简单: { label: '简单', className: 'difficulty--easy', tone: '入门题' },
  中等: { label: '中等', className: 'difficulty--normal', tone: '进阶题' },
  困难: { label: '困难', className: 'difficulty--hard', tone: '烧脑题' }
}

/** 选项字母 */
export const OPTION_LETTERS = ['A', 'B', 'C', 'D']
