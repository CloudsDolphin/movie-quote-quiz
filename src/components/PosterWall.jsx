import { useMemo } from 'react'

import { buildPosters } from '../utils/posters.js'
import { ALL_QUESTIONS } from '../utils/questions.js'

/**
 * 毛玻璃海报背景墙
 * 200 张程序化生成的电影海报以网格平铺，上方叠加半透明模糊层，
 * 形成「磨砂玻璃 + 电影墙」的观感；鼠标悬停时海报会有轻微放大与提亮。
 */
export default function PosterWall() {
  const posters = useMemo(() => buildPosters(ALL_QUESTIONS, 200), [])

  return (
    <div className="poster-wall" aria-hidden="true">
      <div className="poster-wall__grid">
        {posters.map((poster) => (
          <div className={`poster poster--${poster.variant}`} key={poster.id} style={poster.style}>
            <span className="poster__title">{poster.title}</span>
            <span className="poster__year">{poster.year}</span>
          </div>
        ))}
      </div>
      <div className="poster-wall__veil" />
      <div className="poster-wall__glow" />
    </div>
  )
}
