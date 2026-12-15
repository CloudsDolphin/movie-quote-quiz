import { useCallback, useState } from 'react'

import GameHeader from './components/GameHeader.jsx'
import PosterWall from './components/PosterWall.jsx'
import StatsBar from './components/StatsBar.jsx'
import ProgressBar from './components/ProgressBar.jsx'
import QuestionCard from './components/QuestionCard.jsx'
import OptionList from './components/OptionList.jsx'
import FeedbackPanel from './components/FeedbackPanel.jsx'
import StartScreen from './components/StartScreen.jsx'
import ResultScreen from './components/ResultScreen.jsx'

import { TOTAL_QUESTIONS, SCORE_PER_CORRECT } from './utils/constants.js'
import { ALL_QUESTIONS, BANK_META, pickQuestions } from './utils/questions.js'
import { readBestScore, writeBestScore } from './utils/storage.js'

const PHASE = { START: 'start', QUIZ: 'quiz', RESULT: 'result' }

const PHASE_STATUS_TEXT = {
  [PHASE.START]: '等待开始',
  [PHASE.QUIZ]: '挑战进行中',
  [PHASE.RESULT]: '本局结束'
}

export default function App() {
  const [phase, setPhase] = useState(PHASE.START)
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [bestScore, setBestScore] = useState(() => readBestScore())
  const [isNewRecord, setIsNewRecord] = useState(false)

  const total = questions.length || TOTAL_QUESTIONS
  const currentQuestion = questions[current]

  /** 开始新一局：重新抽题并重置本局数据 */
  const startGame = useCallback(() => {
    setQuestions(pickQuestions(TOTAL_QUESTIONS))
    setCurrent(0)
    setSelected(null)
    setSubmitted(false)
    setScore(0)
    setCorrectCount(0)
    setWrongCount(0)
    setStreak(0)
    setBestStreak(0)
    setIsNewRecord(false)
    setPhase(PHASE.QUIZ)
  }, [])

  /** 结束本局并写入历史最高分 */
  const finishGame = useCallback((finalScore) => {
    const stored = readBestScore()
    if (finalScore > stored) {
      writeBestScore(finalScore)
      setIsNewRecord(true)
    }
    setBestScore(Math.max(stored, finalScore))
    setPhase(PHASE.RESULT)
  }, [])

  /** 选择选项（提交前可反复修改） */
  const handleSelect = useCallback(
    (index) => {
      if (submitted) return
      setSelected(index)
    },
    [submitted]
  )

  /** 提交答案：每题只有一次作答机会 */
  const handleSubmit = useCallback(() => {
    if (submitted || selected === null || !currentQuestion) return
    if (selected === currentQuestion.answerIndex) {
      const nextStreak = streak + 1
      setScore((prev) => prev + SCORE_PER_CORRECT)
      setCorrectCount((prev) => prev + 1)
      setStreak(nextStreak)
      setBestStreak((prev) => Math.max(prev, nextStreak))
    } else {
      setWrongCount((prev) => prev + 1)
      setStreak(0)
    }
    setSubmitted(true)
  }, [submitted, selected, currentQuestion, streak])

  /** 跳过本题：不得分，直接展示正确答案 */
  const handleSkip = useCallback(() => {
    if (submitted) return
    setWrongCount((prev) => prev + 1)
    setStreak(0)
    setSubmitted(true)
  }, [submitted])

  /** 进入下一题；答完最后一题则结算 */
  const handleNext = useCallback(() => {
    if (current + 1 >= questions.length) {
      finishGame(score)
      return
    }
    setCurrent((prev) => prev + 1)
    setSelected(null)
    setSubmitted(false)
  }, [current, questions.length, score, finishGame])

  const goHome = useCallback(() => setPhase(PHASE.START), [])

  return (
    <div className="app">
      <PosterWall />

      <div className="app__inner">
        <GameHeader status={PHASE_STATUS_TEXT[phase]} />

        {phase === PHASE.START ? (
          <StartScreen bestScore={bestScore} meta={BANK_META} onStart={startGame} />
        ) : null}

        {phase === PHASE.QUIZ && currentQuestion ? (
          <main className="game">
            <StatsBar
              score={score}
              correctCount={correctCount}
              current={current + 1}
              total={total}
              bestStreak={bestStreak}
            />

            <ProgressBar current={current + 1} total={total} />

            <section className="glass glass--panel game__panel">
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                index={current}
                total={total}
              />

              <OptionList
                question={currentQuestion}
                selected={selected}
                submitted={submitted}
                onSelect={handleSelect}
              />

              <div className="action-bar">
                <button
                  className="btn btn--primary btn--submit"
                  type="button"
                  disabled={selected === null || submitted}
                  onClick={handleSubmit}
                >
                  {submitted ? '已提交' : '提交答案'}
                </button>
                <button
                  className="btn btn--ghost"
                  type="button"
                  disabled={submitted}
                  onClick={handleSkip}
                >
                  跳过本题
                </button>
                <p className="action-bar__tip">
                  {submitted
                    ? '本题已提交，查看下方解析后进入下一题'
                    : '选择一个选项后点击提交，每题只有一次作答机会'}
                </p>
              </div>
            </section>

            {submitted ? (
              <FeedbackPanel
                question={currentQuestion}
                selected={selected}
                onNext={handleNext}
                isLast={current + 1 >= total}
              />
            ) : null}
          </main>
        ) : null}

        {phase === PHASE.RESULT ? (
          <ResultScreen
            score={score}
            total={total}
            correctCount={correctCount}
            wrongCount={wrongCount}
            bestScore={bestScore}
            isNewRecord={isNewRecord}
            onRestart={startGame}
            onHome={goHome}
          />
        ) : null}
      </div>

      <footer className="app__footer">
        <span>电影台词猜猜乐 · 一句台词，唤醒一部电影 · 题库 {ALL_QUESTIONS.length} 道</span>
      </footer>
    </div>
  )
}
