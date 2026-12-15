/**
 * 页面顶部：游戏名称、英文副标题与当前游戏状态
 * @param {{status?: string}} props
 */
export default function GameHeader({ status = '等待开始' }) {
  return (
    <header className="game-header">
      <div className="game-header__brand">
        <span className="game-header__reel" aria-hidden="true" />
        <div>
          <h1 className="game-header__title">电影台词猜猜乐</h1>
          <p className="game-header__subtitle">CINEMA QUOTE QUIZ</p>
        </div>
      </div>
      <div className="game-header__status" role="status" aria-live="polite">
        <span className="game-header__dot" aria-hidden="true" />
        <span className="game-header__status-text">{status}</span>
      </div>
    </header>
  )
}
