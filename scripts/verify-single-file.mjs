// 通过 CDP 驱动 file:// 下的单文件页面，验证完整答题链路
// 用法：先启动带 --remote-debugging-port 的 Chrome，再执行：
//   node scripts/verify-single-file.mjs
const PORT = process.env.CDP_PORT || 9333

async function main() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
  const page = list.find((t) => t.type === 'page')
  if (!page) throw new Error('未找到页面 target')

  // Node 18+ 内置 WebSocket，无需额外依赖
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  let id = 0
  const pending = new Map()

  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data.toString())
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(JSON.stringify(msg.error)))
      else resolve(msg.result)
    }
  })

  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve)
    ws.addEventListener('error', reject)
  })

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      id += 1
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params }))
    })

  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (res.exceptionDetails) {
      throw new Error('页面异常: ' + JSON.stringify(res.exceptionDetails.exception?.description || res.exceptionDetails.text))
    }
    return res.result.value
  }

  const result = await evaluate(`(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const txt = (el) => (el && el.textContent ? el.textContent.trim() : null);
    const out = { url: location.protocol + '//' + location.host + location.pathname.split('/').pop() };

    out.protocol = location.protocol;
    out.posters = document.querySelectorAll('.poster').length;
    out.hasStart = !!document.querySelector('.start-screen');
    out.startBtn = !!Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('开始挑战'));

    // 开始一局
    Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('开始挑战')).click();
    await sleep(500);

    out.q1 = txt(document.querySelector('.question-card__text'));
    out.optionCount = document.querySelectorAll('.option').length;
    out.submitDisabledBefore = document.querySelector('.btn--submit').disabled;

    // 选中第一个选项并提交
    document.querySelectorAll('.option')[0].click();
    await sleep(150);
    out.optClass = document.querySelectorAll('.option')[0].className;
    out.submitEnabledAfterSelect = !document.querySelector('.btn--submit').disabled;
    document.querySelector('.btn--submit').click();
    await sleep(350);

    out.feedbackTitle = txt(document.querySelector('.feedback__title'));
    out.feedbackSub = txt(document.querySelector('.feedback__subtitle'));
    out.postClasses = Array.from(document.querySelectorAll('.option')).map((o) => o.className);
    out.allDisabled = Array.from(document.querySelectorAll('.option')).every((o) => o.disabled);
    out.stats = Array.from(document.querySelectorAll('.stats-bar__item')).map((s) => s.textContent.trim());
    out.movieTitle = txt(document.querySelector('.feedback__movie-title'));

    // 下一题
    document.querySelector('.feedback__next').click();
    await sleep(350);
    out.q2 = txt(document.querySelector('.question-card__text'));

    // 跑完剩余 9 题，全部选第一个选项
    for (let i = 1; i < 10; i++) {
      document.querySelectorAll('.option')[0].click();
      await sleep(110);
      document.querySelector('.btn--submit').click();
      await sleep(250);
      document.querySelector('.feedback__next').click();
      await sleep(280);
    }

    out.result = {
      score: txt(document.querySelector('.result-screen__score-value')),
      cells: Array.from(document.querySelectorAll('.result-screen__cell')).map((c) => c.textContent.trim()),
      buttons: Array.from(document.querySelectorAll('.result-screen__actions button')).map((b) => b.textContent.trim())
    };

    // localStorage 在 file:// 下是否可用
    try {
      localStorage.setItem('__probe__', '1');
      out.localStorageWorks = localStorage.getItem('__probe__') === '1';
      localStorage.removeItem('__probe__');
    } catch (e) {
      out.localStorageWorks = 'ERROR: ' + String(e);
    }

    return out;
  })()`)

  console.log(JSON.stringify(result, null, 2))
  ws.close()
}

main().catch((e) => {
  console.error('验证失败:', e.message)
  process.exit(1)
})
