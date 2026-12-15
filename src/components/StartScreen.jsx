import { TOTAL_QUESTIONS, SCORE_PER_CORRECT } from '../utils/constants.js'

const TYPE_LABELS = {
  quote: '台词猜片',
  director: '导演问答',
  year: '年份问答',
  sameDirector: '同导演作品'
}

/**
 * 开始页面：宣传语、题库概览、规则说明与历史最高分
 * @param {{bestScore: number, meta: object, onStart: () => void}} props
 */
export default function StartScreen({ bestScore, meta, onStart }) {
  const types = meta?.types || {}
  const typeList = Object.entries(types).map(([key, value]) => ({
    label: TYPE_LABELS[key] || key,
    value
  }))

  return (
    <main className="start-screen">
      <section className="glass glass--panel start-screen__hero">
        <p className="start-screen__kicker">经典华语电影 · 闯关答题</p>
        <h2 className="start-screen__slogan">
          一句台词，唤醒一部电影。
          <br />
          你能猜中多少？
        </h2>
        <p className="start-screen__desc">
          题库共收录 <strong>{meta?.total ?? 0}</strong> 道电影相关题目，覆盖{' '}
          <strong>{meta?.filmCount ?? 0}</strong> 部电影。每局随机抽取 {TOTAL_QUESTIONS} 道，
          每答对一题得 {SCORE_PER_CORRECT} 分，答错不扣分。
        </p>

        <div className="start-screen__actions">
          <button className="btn btn--primary btn--large" type="button" onClick={onStart}>
            开始挑战
          </button>
        </div>

        <div className="start-screen__record">
          <span className="start-screen__record-label">历史最高分</span>
          <span className="start-screen__record-value">
            {bestScore}
            <em>分</em>
          </span>
        </div>
      </section>

      <section className="glass glass--panel start-screen__rules">
        <h3 className="start-screen__rules-title">游戏规则</h3>
        <ul className="rules-list">
          <li>
            <span className="rules-list__index">01</span>
            <span>每局共 {TOTAL_QUESTIONS} 道题，题目随机抽取，局内不重复。</span>
          </li>
          <li>
            <span className="rules-list__index">02</span>
            <span>四选一单选题，答对得 {SCORE_PER_CORRECT} 分，答错与跳过均不得分、不扣分。</span>
          </li>
          <li>
            <span className="rules-list__index">03</span>
            <span>每题只有一次作答机会，提交后选项锁定，无法重复得分。</span>
          </li>
          <li>
            <span className="rules-list__index">04</span>
            <span>提交后会展示正确选项、影片年份、导演、演员与背景介绍。</span>
          </li>
          <li>
            <span className="rules-list__index">05</span>
            <span>完成全部题目后结算成绩，最高分保存在本地浏览器。</span>
          </li>
        </ul>

        <div className="bank-types">
          {typeList.map((item) => (
            <div className="bank-types__item" key={item.label}>
              <span className="bank-types__value">{item.value}</span>
              <span className="bank-types__label">{item.label}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
