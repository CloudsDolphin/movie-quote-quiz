const LETTERS = ['A', 'B', 'C', 'D']

/**
 * 选项列表：支持选择、高亮反馈与提交后锁定
 * @param {{
 *   question: object,
 *   selected: number|null,
 *   submitted: boolean,
 *   onSelect: (index: number) => void
 * }} props
 */
export default function OptionList({ question, selected, submitted, onSelect }) {
  return (
    <div className="options" role="radiogroup" aria-label="备选答案">
      {question.options.map((option, index) => {
        const isAnswer = index === question.answerIndex
        const isSelected = index === selected

        let state = 'idle'
        if (submitted) {
          if (isAnswer) state = 'correct'
          else if (isSelected) state = 'wrong'
          else state = 'muted'
        } else if (isSelected) {
          state = 'selected'
        }

        return (
          <button
            type="button"
            key={`${option}-${index}`}
            className={`option option--${state}`}
            role="radio"
            aria-checked={isSelected}
            disabled={submitted}
            onClick={() => onSelect(index)}
          >
            <span className="option__letter">{LETTERS[index]}</span>
            <span className="option__text">{option}</span>
            <span className="option__mark" aria-hidden="true">
              {submitted && isAnswer ? '✓' : submitted && isSelected ? '✕' : ''}
            </span>
          </button>
        )
      })}
    </div>
  )
}
