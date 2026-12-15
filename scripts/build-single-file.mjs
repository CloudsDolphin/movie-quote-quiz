#!/usr/bin/env node
/**
 * 单文件打包器
 * ---------------------------------------------------------------
 * Vite 构建产物使用 <script type="module"> + 跨域属性，
 * 通过 file:// 协议直接双击打开时，浏览器会以 CORS 原因拒绝加载模块脚本，
 * 表现为「双击打开一片空白」。
 *
 * 本脚本把 dist/ 下的 JS 与 CSS 内联进 HTML，输出一个自包含的
 * 单文件版本，双击即可运行（无需本地服务器）。
 *
 * 前提：产物必须是自包含的 IIFE —— 不含顶层 import / export / import.meta。
 * 脚本会主动校验这些前提，不满足时直接报错退出。
 *
 * 输出：
 *   release/电影台词猜猜乐-双击打开.html   单文件版（双击即玩）
 *   电影台词猜猜乐-双击打开.html            根目录副本，方便直接找到
 *
 * 运行：npm run build:single
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const DIST = resolve(ROOT, 'dist')
const INDEX_HTML = resolve(DIST, 'index.html')

/** 判断 dist/index.html 是否仍为「带外链」的原始形态 */
function isReferenceForm(text) {
  return /<script type="module"[^>]*src=/.test(text)
}

/**
 * 保证拿到原始（带外链）产物：
 * 若 dist/index.html 已被内联过（重复执行本脚本），重新跑一次 vite build 还原。
 */
function ensureReferenceForm() {
  if (!existsSync(INDEX_HTML)) {
    console.log('· 未找到 dist/index.html，正在执行 vite build …')
    runViteBuild()
    return
  }
  if (!isReferenceForm(readFileSync(INDEX_HTML, 'utf8'))) {
    console.log('· dist/index.html 已是内联形态，正在重新执行 vite build 还原原始产物 …')
    runViteBuild()
  }
}

function runViteBuild() {
  const viteBin = resolve(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')
  if (!existsSync(viteBin)) {
    console.error('✗ 未找到 vite，请先执行 npm install')
    process.exit(1)
  }
  execFileSync(process.execPath, [viteBin, 'build'], { cwd: ROOT, stdio: 'inherit' })
}

ensureReferenceForm()

let html = readFileSync(INDEX_HTML, 'utf8')

/** 读取构建产物并内联到 HTML */
function inlineAsset(pattern, wrap) {
  const match = html.match(pattern)
  if (!match) return null

  const [, href] = match
  const filePath = resolve(DIST, href.replace(/^\.?\//, ''))
  if (!existsSync(filePath)) {
    console.error(`✗ 构建产物缺失：${filePath}`)
    process.exit(1)
  }

  const code = readFileSync(filePath, 'utf8')
  // 必须用函数形式做替换：字符串形式的替换值里 `$&` / `$1` 等会被当作
  // 特殊替换模式解释，压缩后的 JS 含有大量 `$&`，会被错误地展开为原标签文本。
  html = html.replace(match[0], () => wrap(code))
  return { href, filePath, size: code.length, code }
}

const assets = []

// 1) 内联 CSS
const css = inlineAsset(
  /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
  (code) => `<style>\n${code}\n</style>`
)
if (css) assets.push({ kind: 'css', ...css })

// 2) 内联 JS（去掉 module / crossorigin，使其成为经典脚本）
const js = inlineAsset(
  /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
  (code) => `\n<script>\n${code}\n</script>\n`
)
if (js) assets.push({ kind: 'js', ...js })

if (!css || !js) {
  console.error('✗ 未能在 dist/index.html 中定位到 CSS / JS 引用，构建格式可能已变化')
  process.exit(1)
}

// 3) 校验内联的 JS 不含 ES Module 语法（否则作为经典脚本运行会报错）
const jsCode = readFileSync(js.filePath, 'utf8')
const problems = []
if (/^\s*import\s/m.test(jsCode)) problems.push('存在顶层 import 语句')
if (/^\s*export\s/m.test(jsCode)) problems.push('存在顶层 export 语句')
if (jsCode.includes('import.meta')) problems.push('使用了 import.meta')
if (/^\s*await\s/m.test(jsCode)) problems.push('存在顶层 await')
if (problems.length) {
  console.error('✗ 构建产物含 ES Module 语法，无法内联为单文件：')
  problems.forEach((p) => console.error('  - ' + p))
  process.exit(1)
}

// 4) 剥离 Vite 的 modulepreload polyfill
// 该 polyfill 会对 link[rel=modulepreload] 发起 fetch，而单文件产物里
// 没有任何 modulepreload 链接，属于死代码。移除后可确保 file:// 下
// 页面不会发起任何网络请求。
const POLYFILL = /^\(function\(\)\{const t=document\.createElement\("link"\)\.relList;[\s\S]*?\}\)\(\);/
const polyfillMatch = jsCode.match(POLYFILL)
if (!polyfillMatch) {
  console.error('✗ 未找到预期的 modulepreload polyfill，产物格式可能已变化')
  process.exit(1)
}
const strippedJs = jsCode.slice(polyfillMatch[0].length)
html = html.replace(polyfillMatch[0], () => '')

// 5) 校验内联后的内容与「剥离 polyfill 后的源文件」逐字节一致
// （替换值里的 $& 等特殊模式会污染产物，这里做兜底检测）
{
  const inlineScript = html.match(/<script>\n([\s\S]*?)\n<\/script>/)
  if (!inlineScript) {
    console.error('✗ 未能在产物中定位到内联脚本')
    process.exit(1)
  }
  const extracted = inlineScript[1]
  if (extracted !== strippedJs) {
    const at = Array.from(extracted).findIndex((c, i) => c !== strippedJs[i])
    console.error('✗ 内联脚本与源文件不一致，可能在替换过程中被污染')
    console.error(`  首个差异位置：${at}`)
    console.error(`  期望长度：${strippedJs.length}，实际长度：${extracted.length}`)
    process.exit(1)
  }
}

// 6) 把内联脚本移动到 </body> 之前
// Vite 把 <script type="module"> 放在 <head> 中，模块脚本默认 defer（延迟执行），
// 因此原本没问题；但内联成经典脚本后它会在 <head> 中同步执行，
// 此时 <div id="root"> 尚未解析，React 会抛出 "error #299"（容器已被标记为 root）。
// 移到 </body> 前即可保证 root 元素已存在于文档中。
{
  const scriptTag = html.match(/<script>\n[\s\S]*?\n<\/script>/)
  if (!scriptTag) {
    console.error('✗ 未找到内联脚本标签，无法调整位置')
    process.exit(1)
  }
  html = html.replace(scriptTag[0], () => '')
  if (!html.includes('</body>')) {
    console.error('✗ 产物中未找到 </body>')
    process.exit(1)
  }
  html = html.replace('</body>', () => `  ${scriptTag[0]}\n  </body>`)
}

// 7) 补充 file:// 场景需要的标记
html = html.replace(
  '</head>',
  '    <meta name="generator" content="movie-quote-quiz single-file build" />\n  </head>'
)

// 8) 输出
const OUT_DIR = resolve(ROOT, 'release')
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true })

const outFile = resolve(OUT_DIR, '电影台词猜猜乐-双击打开.html')
writeFileSync(outFile, html, 'utf8')

// 回写 dist/index.html：让 dist 目录本身也能直接双击打开
// （dist/assets 下的原始产物保留，供静态服务器按多文件方式托管）
writeFileSync(INDEX_HTML, html, 'utf8')

// 根目录副本，方便直接找到
copyFileSync(outFile, resolve(ROOT, '电影台词猜猜乐-双击打开.html'))

console.log('✓ 已生成单文件版本（双击即可运行，无需本地服务器）')
console.log(`  ${outFile.replace(ROOT, '.')}`)
console.log(`  ${INDEX_HTML.replace(ROOT, '.')}`)
console.log('  电影台词猜猜乐-双击打开.html')
assets.forEach((a) => {
  console.log(`  内联 ${a.kind}: ${a.href}（${(a.size / 1024).toFixed(2)} KB）`)
})
console.log(`  总体积：${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(2)} KB`)
