/**
 * 实时数据统计区
 * @param {{
 *   score: number,
 *   correctCount: number,
 *   current: number,
 *   total: number,
 *   bestStreak: number
 * }} props
 */
export default function StatsBar({ score, correctCount, current, total, bestStreak }) {
  const stats = [
    { label: '当前得分', value: score, suffix: '分', accent: true },
    { label: '答对题数', value: correctCount, suffix: '题' },
    { label: '挑战进度', value: `${current}/${total}`, suffix: '' },
    { label: '最高连对', value: bestStreak, suffix: '连' }
  ]

  return (
    <section className="stats-bar" aria-label="游戏数据统计">
      {stats.map((item) => (
        <div
          key={item.label}
          className={`stats-bar__item${item.accent ? ' stats-bar__item--accent' : ''}`}
        >
          <span className="stats-bar__label">{item.label}</span>
          <span className="stats-bar__value">
            {item.value}
            {item.suffix ? <em className="stats-bar__suffix">{item.suffix}</em> : null}
          </span>
        </div>
      ))}
    </section>
  )
}
