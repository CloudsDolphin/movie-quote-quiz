import { OPTION_LETTERS } from '../utils/constants.js'

/**
 * 答题反馈区：正确 / 错误
 * @param {{
 *   question: object,
 *   selected: number|null,
 *   onNext: () => void,
 *   isLast: boolean
 * }} props
 */
export default function FeedbackPanel({ question, selected, onNext, isLast }) {
  const isCorrect = selected === question.answerIndex
  const film = question.poster || {}

  return (
    <section className={`feedback feedback--${isCorrect ? 'success' : 'error'}`} role="alert">
      <div className="feedback__head">
        <div className="feedback__title-wrap">
          <span className="feedback__icon" aria-hidden="true">
            {isCorrect ? '✓' : '✕'}
          </span>
          <div>
            <h3 className="feedback__title">{isCorrect ? '回答正确！' : '很遗憾，回答错误'}</h3>
            <p className="feedback__subtitle">
              {isCorrect
                ? `你选对了《${film.movie}》，获得 10 分`
                : `正确答案：${OPTION_LETTERS[question.answerIndex]}. ${question.options[question.answerIndex]}`}
            </p>
          </div>
        </div>
        {isCorrect ? <span className="feedback__score">+10 分</span> : null}
      </div>

      <div className="feedback__movie">
        <div className="feedback__movie-title">《{film.movie}》</div>
        <ul className="feedback__meta">
          <li>
            <span>年份</span>
            <strong>{film.year || '—'}</strong>
          </li>
          <li>
            <span>导演</span>
            <strong>{film.director || '—'}</strong>
          </li>
          <li>
            <span>演员</span>
            <strong>{(film.actors || []).join('、') || '—'}</strong>
          </li>
        </ul>
        {question.explanation ? (
          <p className="feedback__explanation">{question.explanation}</p>
        ) : null}
      </div>

      <button className="btn btn--primary feedback__next" type="button" onClick={onNext}>
        {isLast ? '查看本局成绩' : '下一题'}
      </button>
    </section>
  )
}
