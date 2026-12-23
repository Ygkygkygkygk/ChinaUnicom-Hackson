'use strict'

// The lab owns only browser-side orchestration. It does not read storage,
// call a network API, or depend on the existing H5 feature modules.
const Live2DLab = (() => {
  const modelPath = '/model/Mao.model3.json'
  const marks = {}
  const state = { widget: null, raf: 0, frames: 0, lastFrame: performance.now(), fps: 0, runtimeFailed: false }

  function mark(name) {
    marks[name] = performance.now()
    performance.mark(`live2d-${name}`)
  }

  function elapsed(start, end) {
    return marks[start] && marks[end] ? `${Math.round(marks[end] - marks[start])} ms` : '—'
  }

  function setStatus(message, kind = 'info') {
    const node = document.querySelector('#live2d-status')
    if (node) {
      node.textContent = message
      node.dataset.kind = kind
    }
    const log = document.querySelector('#live2d-log')
    if (log) {
      const line = document.createElement('li')
      line.textContent = `${new Date().toLocaleTimeString()}  ${message}`
      log.prepend(line)
      while (log.children.length > 8) log.lastElementChild.remove()
    }
  }

  function showFallback(message) {
    state.runtimeFailed = true
    document.body.classList.add('live2d-runtime-error')
    const preview = document.querySelector('#live2d-fallback')
    if (preview) preview.hidden = false
    setStatus(message, 'error')
  }

  function updateMetrics() {
    const node = document.querySelector('#live2d-metrics')
    if (!node) return
      node.innerHTML = `加载耗时 <strong>${elapsed('start', 'ready')}</strong> · FPS <strong>${state.fps || '—'}</strong> · 模型 <strong>Mao</strong>`
  }

  function frame(now) {
    state.frames += 1
    if (now - state.lastFrame >= 1000) {
      state.fps = state.frames
      state.frames = 0
      state.lastFrame = now
      updateMetrics()
    }
    state.raf = requestAnimationFrame(frame)
  }

  async function destroy() {
    if (state.widget) {
      await state.widget.destroy()
      state.widget = null
    }
    if (state.raf) cancelAnimationFrame(state.raf)
    state.raf = 0
  }

  async function start() {
    if (state.widget) return
    mark('start')
    setStatus('正在初始化 WebGL 和模型…')
    if (!globalThis.L2D_WIDGET?.createWidget) {
      showFallback('播放器脚本没有加载，已显示兼容性预览。')
      return
    }
    try {
      state.widget = globalThis.L2D_WIDGET.createWidget({
        model: {
          path: modelPath,
          scale: 0.72,
          logLevel: 'error',
          tips: {
            welcomeMessage: ['你好，我是 Live2D 示例模型。', '可以移动指针观察头部转动。'],
            messages: ['输入演示文字时，我会做口型同步。', '身体和装饰物由模型物理参数驱动。'],
            duration: 4200,
            interval: 6500,
            typing: { param: 'ParamMouthOpenY', speed: 90, minValue: 0.2, maxValue: 1 }
          }
        },
        position: 'bottom-right',
        size: { width: 300, height: 360 },
        primaryColor: '#e60012',
        transitionType: 'fade',
        transitionDuration: 500,
        menus: { align: 'left' }
      })
      state.widget.l2d.on('loaded', () => {
        mark('ready')
        document.body.classList.add('live2d-loaded')
        updateMetrics()
        setStatus('模型已加载，可移动指针、点击模型或播放口型演示。', 'success')
      })
      setTimeout(() => {
        if (!marks.ready) showFallback('WebGL 运行时初始化超时，已显示兼容性预览。')
      }, 8000)
      state.raf = requestAnimationFrame(frame)
    } catch (error) {
      showFallback(`模型加载失败，已显示兼容性预览。`)
    }
  }

  function demoLipSync() {
    const widget = state.widget
    const l2d = widget?.l2d
    const model = l2d?.model || l2d?.models?.[0]
    const parameter = model?.parameters?.find?.(item => /MouthOpenY/i.test(item.id || item.name || ''))
    if (parameter && typeof parameter.value === 'number') {
      const original = parameter.value
      let step = 0
      const timer = setInterval(() => {
        parameter.value = Math.abs(Math.sin(step / 2))
        step += 1
        if (step > 16) {
          clearInterval(timer)
          parameter.value = original
        }
      }, 80)
      setStatus('已触发口型参数演示')
      return
    }
    document.querySelector('#live2d-fallback')?.setAttribute('data-lip', 'on')
    setTimeout(() => document.querySelector('#live2d-fallback')?.removeAttribute('data-lip'), 1800)
    setStatus('已启用打字提示，口型将随提示文字开合')
  }

  function bind() {
    document.querySelector('#live2d-start')?.addEventListener('click', start)
    document.querySelector('#live2d-destroy')?.addEventListener('click', async () => {
      await destroy()
      setStatus('模型已销毁，WebGL 资源已释放')
    })
    document.querySelector('#live2d-lipsync')?.addEventListener('click', demoLipSync)
    document.querySelector('#live2d-sleep')?.addEventListener('click', () => {
      if (state.widget) {
        state.widget.sleep()
        setStatus('模型已进入休息状态，可点击状态条唤醒')
      }
    })
    document.querySelector('#mascot-stage')?.addEventListener('pointermove', event => {
      const rect = event.currentTarget.getBoundingClientRect()
      const tilt = ((event.clientX - rect.left) / rect.width - 0.5) * 8
      event.currentTarget.style.setProperty('--mascot-tilt', `${tilt.toFixed(2)}deg`)
    })
    window.addEventListener('error', event => {
      const message = String(event.error?.message || event.message || '')
      if (/csmReviveMoc|WebGL|WebAssembly|l2d-widget/i.test(message)) showFallback('当前浏览器的 WebGL 运行时不兼容，已显示兼容性预览。')
    })
    window.addEventListener('unhandledrejection', event => {
      const message = String(event.reason?.message || event.reason || '')
      if (/csmReviveMoc|WebGL|WebAssembly|l2d-widget/i.test(message)) showFallback('Live2D WebAssembly 初始化失败，已显示兼容性预览。')
    })
  }

  return { bind, start }
})()

globalThis.Live2DLab = Live2DLab
