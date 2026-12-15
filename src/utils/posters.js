/**
 * 程序化电影海报生成器
 * ---------------------------------------------------------------
 * 项目规范禁止未经授权批量抓取网站剧照，因此这里的 200 张「海报」
 * 全部由 CSS 渐变实时合成：每张依据影片名哈希取色与版式，
 * 拼贴后作为毛玻璃背景墙使用。零外部图片请求、零版权风险。
 */

const PALETTES = [
  { base: '#1b2a4a', glow: '#3d5a8a', accent: '#c9a366' },
  { base: '#3a1f22', glow: '#8a3f3a', accent: '#e0c391' },
  { base: '#16302c', glow: '#2f6b5c', accent: '#d8c79a' },
  { base: '#2a2140', glow: '#6a4f9c', accent: '#e6c8a0' },
  { base: '#3c2c18', glow: '#9a7434', accent: '#f0d9a8' },
  { base: '#12263a', glow: '#2c5d80', accent: '#9fc6d8' },
  { base: '#331c2c', glow: '#7a3550', accent: '#e3b9c4' },
  { base: '#23252b', glow: '#4c525e', accent: '#c9a366' },
  { base: '#1d2b22', glow: '#4f7a4a', accent: '#d7d29a' },
  { base: '#301f14', glow: '#8a5a2b', accent: '#f2d7a0' }
]

const VARIANTS = ['sun', 'portrait', 'stripes', 'title', 'noir']

/** 字符串哈希，用于稳定地决定每张海报的配色与版式 */
function hashString(str) {
  let hash = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function posterBackground(palette, variant, seed) {
  const angle = 100 + (seed % 9) * 22
  switch (variant) {
    case 'sun':
      return [
        `radial-gradient(circle at 50% 34%, ${palette.glow} 0%, ${palette.base} 44%, #05070d 100%)`,
        `linear-gradient(${angle}deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 62%)`
      ].join(', ')
    case 'portrait':
      return [
        `radial-gradient(ellipse 40% 58% at 50% 64%, ${palette.accent} 0%, ${palette.base} 58%, #05070d 100%)`,
        `radial-gradient(circle at 78% 18%, rgba(255,255,255,.14) 0%, transparent 46%)`
      ].join(', ')
    case 'stripes':
      return [
        `repeating-linear-gradient(${angle}deg, ${palette.base} 0 9px, ${palette.glow} 9px 18px)`,
        `linear-gradient(${angle + 90}deg, rgba(0,0,0,.65), rgba(0,0,0,.1))`
      ].join(', ')
    case 'title':
      return [
        `linear-gradient(${angle}deg, ${palette.base} 0%, ${palette.glow} 100%)`,
        `radial-gradient(ellipse 80% 50% at 50% 100%, rgba(0,0,0,.72), transparent 70%)`
      ].join(', ')
    default:
      return [
        `linear-gradient(${angle}deg, #05070d 0%, ${palette.base} 48%, ${palette.glow} 100%)`,
        `radial-gradient(circle at 26% 24%, rgba(255,255,255,.12), transparent 52%)`
      ].join(', ')
  }
}

/**
 * 依据题目生成海报墙
 * @param {Array} questions 题库（每题带 poster 影片信息）
 * @param {number} count 海报数量，默认 200
 * @returns {Array} 海报描述对象
 */
export function buildPosters(questions, count = 200) {
  const posters = []
  for (let i = 0; i < count; i += 1) {
    const question = questions[i % questions.length]
    const film = question.poster || {}
    const title = film.movie || '未知影片'
    const hash = hashString(`${title}#${i}`)
    const palette = PALETTES[hash % PALETTES.length]
    // 必须用无符号右移 >>>：hash 已是 32 位无符号值，>> 会把它当作有符号数处理，
    // 当 hash > 2^31 时结果为负，负数取模得到负下标，导致 VARIANTS[-n] 为 undefined。
    const variant = VARIANTS[(hash >>> 5) % VARIANTS.length]
    const delay = (i % 12) * 60

    posters.push({
      id: i,
      title,
      year: film.year,
      variant,
      style: {
        background: posterBackground(palette, variant, hash),
        '--poster-accent': palette.accent,
        '--poster-tilt': `${((hash % 7) - 3) * 0.7}deg`,
        transitionDelay: `${delay}ms`
      }
    })
  }
  return posters
}
