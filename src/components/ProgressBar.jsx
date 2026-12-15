/**
 * 挑战进度条
 * @param {{current: number, total: number}} props
 */
export default function ProgressBar({ current, total }) {
  const percent = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0

  return (
    <div className="progress">
      <div
        className="progress__track"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label="挑战进度"
      >
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="progress__text">
        已进行 <strong>{percent}%</strong>
      </span>
    </div>
  )
}
