import { DIFFICULTY_META } from '../utils/constants.js'

/**
 * 题目卡片：题号、题型、难度与题干
 * @param {{question: object, index: number, total: number}} props
 */
export default function QuestionCard({ question, index, total }) {
  const meta = DIFFICULTY_META[question.difficulty] || DIFFICULTY_META.简单

  return (
    <article className="question-card">
      <div className="question-card__meta">
        <span className="question-card__index">
          第 <strong>{index + 1}</strong> 题 / 共 {total} 题
        </span>
        <span className="chip chip--type">{question.typeLabel}</span>
        <span className={`difficulty ${meta.className}`}>
          <span className="difficulty__dot" aria-hidden="true" />
          {meta.label} · {meta.tone}
        </span>
      </div>

      <h2 className="question-card__text">{question.question}</h2>
    </article>
  )
}
