/**
 * 成绩结算页面
 * @param {{
 *   score: number,
 *   total: number,
 *   correctCount: number,
 *   wrongCount: number,
 *   bestScore: number,
 *   isNewRecord: boolean,
 *   onRestart: () => void,
 *   onHome: () => void
 * }} props
 */
export default function ResultScreen({
  score,
  total,
  correctCount,
  wrongCount,
  bestScore,
  isNewRecord,
  onRestart,
  onHome
}) {
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0

  const summary = [
    { label: '最终得分', value: score, suffix: '分', accent: true },
    { label: '总题目数', value: total, suffix: '题' },
    { label: '答对题数', value: correctCount, suffix: '题' },
    { label: '答错 / 跳过', value: wrongCount, suffix: '题' },
    { label: '正确率', value: accuracy, suffix: '%' },
    { label: '历史最高分', value: bestScore, suffix: '分' }
  ]

  return (
    <main className="result-screen">
      <section className="glass glass--panel result-screen__panel">
        {isNewRecord ? (
          <p className="result-screen__record">
            <span aria-hidden="true">🏆</span> 恭喜！你刷新了历史最高分
          </p>
        ) : null}

        <h2 className="result-screen__title">本局成绩结算</h2>
        <p className="result-screen__subtitle">
          {accuracy >= 80
            ? '影帝级别！这段胶片你看得比台词还熟。'
            : accuracy >= 50
              ? '不错的成绩，再来一局冲击满分级吧。'
              : '还差得远呢，回去把经典片补一补。'}
        </p>

        <div className="result-screen__score">
          <span className="result-screen__score-label">最终得分</span>
          <span className="result-screen__score-value">
            {score}
            <em>分</em>
          </span>
        </div>

        <dl className="result-screen__summary">
          {summary.map((item) => (
            <div
              key={item.label}
              className={`result-screen__cell${item.accent ? ' result-screen__cell--accent' : ''}`}
            >
              <dt>{item.label}</dt>
              <dd>
                {item.value}
                {item.suffix ? <em>{item.suffix}</em> : null}
              </dd>
            </div>
          ))}
        </dl>

        <div className="result-screen__actions">
          <button className="btn btn--primary btn--large" type="button" onClick={onRestart}>
            再挑战一次
          </button>
          <button className="btn btn--ghost btn--large" type="button" onClick={onHome}>
            返回开始页面
          </button>
        </div>
      </section>
    </main>
  )
}
