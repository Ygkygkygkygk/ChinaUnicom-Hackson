const { chromium } = require('playwright')
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')

const url = process.env.TEST_URL || pathToFileURL(resolve('output/客户经理助手-H5/客户经理助手.html')).href
let browser

before(async () => {
  const executablePath = process.env.CHROME_BIN || fs.globSync(process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-mac-*/chrome-headless-shell').sort().at(-1)
  browser = await chromium.launch({ headless: true, executablePath })
})

after(async () => browser?.close())

async function launch() {
  const page = await browser.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) },
    })
    class FakeAudioContext {
      constructor() { this.sampleRate = 16_000; this.destination = {} }
      async resume() {}
      async close() {}
      createMediaStreamSource() { return { connect() {}, disconnect() {} } }
      createScriptProcessor() { const node = { onaudioprocess: null, connect() {}, disconnect() {} }; window.__voiceProcessor = node; return node }
      createGain() { return { gain: { value: 0 }, connect() {}, disconnect() {} } }
    }
    window.AudioContext = FakeAudioContext
    const originalFetch = window.fetch.bind(window)
    window.fetch = (input, init) => String(input).endsWith('/api/transcribe')
      ? Promise.resolve(new Response(JSON.stringify({ text: '客户需要远程视频监控' }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      : originalFetch(input, init)
  })
  await page.goto(url)
  return page
}

test('录音完成后通过 Host 接口转写并回填输入框', async () => {
  const page = await launch()
  await page.getByRole('button', { name: '语音输入' }).click()
  await page.getByText('正在录音').waitFor()
  await page.waitForTimeout(600)
  await page.evaluate(() => {
    const data = new Float32Array(9000)
    data.fill(.1)
    window.__voiceProcessor.onaudioprocess({ inputBuffer: { getChannelData: () => data } })
  })
  await page.getByRole('button', { name: '完成录音并转文字' }).click()
  await page.getByText('语音已转成文字，可直接编辑').waitFor()
  assert.equal(await page.getByRole('textbox', { name: '消息' }).inputValue(), '客户需要远程视频监控')
  await page.close()
})

test('取消录音会回到普通输入框', async () => {
  const page = await launch()
  await page.getByRole('button', { name: '语音输入' }).click()
  await page.getByText('正在录音').waitFor()
  await page.getByRole('button', { name: '取消语音输入' }).click()
  await page.getByRole('button', { name: '语音输入' }).waitFor()
  assert.equal(await page.locator('#voice-panel').isHidden(), true)
  await page.close()
})
