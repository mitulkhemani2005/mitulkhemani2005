'use client'

import { useEffect, useRef } from 'react'

const layerSizes = [14, 18, 22, 24, 24, 22, 18, 14]
const weights = layerSizes.slice(1).map((count, layer) => {
  const inputCount = layerSizes[layer]
  return Array.from({ length: count }, (_, target) => {
    const center = Math.round(target * (inputCount - 1) / (count - 1))
    const sources = new Set([center - 3, center, center + 3, (target * 7 + layer * 3) % inputCount].map((source) => (source + inputCount) % inputCount))
    return [...sources].map((source) => ({
      source,
      weight: Math.sin((source + 1) * (target + 1) * 0.87 + layer * 1.61) * 1.25,
    }))
  })
})
const stepSeconds = 2.4
const cycleSeconds = stepSeconds * weights.length + 3.8
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const mix = (from: number, to: number, phase: number) => from + (to - from) * phase

function forwardPass(sample: number) {
  const activations = [Array.from({ length: layerSizes[0] }, (_, index) =>
    0.5 + Math.sin(sample * 1.73 + index * 1.86) * 0.43,
  )]

  for (const [index, layer] of weights.entries()) {
    const previous = activations[index]
    activations.push(layer.map((incoming, node) => {
      const weightedSum = incoming.reduce((sum, { weight, source }) => sum + weight * previous[source], 0)
      const bias = 0.36 * Math.cos((node + 1) * 1.3 + index)
      return 1 / (1 + Math.exp(-(weightedSum + bias)))
    }))
  }

  return activations
}

function drawNetwork(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsed: number,
  scroll: number,
  reducedMotion: boolean,
) {
  const sample = Math.floor(elapsed / cycleSeconds)
  const phase = reducedMotion ? weights.length : (elapsed % cycleSeconds) / stepSeconds
  const activations = forwardPass(sample)
  const compact = width < 680
  const warp = reducedMotion ? 0 : Math.sin(scroll * 0.43) * 0.014

  const points = layerSizes.map((count, layer) =>
    Array.from({ length: count }, (_, index) => {
      const row = (index + 0.5) / count
      return {
        x: width * (0.049 + layer * 0.129) + Math.sin(row * 9 + layer * 1.6) * (compact ? 5 : 18),
        y: height * (0.055 + row * 0.89 + warp * Math.sin(layer + 1)) + Math.cos(index * 1.7 + layer) * 7,
      }
    }),
  )

  ctx.clearRect(0, 0, width, height)
  ctx.lineWidth = 0.75
  for (const negative of [false, true]) {
    ctx.strokeStyle = negative ? '#b282b91c' : '#809aff20'
    ctx.beginPath()
    for (const [layer, targets] of weights.entries()) {
      for (const [target, edges] of targets.entries()) {
        const to = points[layer + 1][target]
        for (const { source, weight } of edges) {
          if ((weight < 0) !== negative) continue
          const from = points[layer][source]
          ctx.moveTo(from.x, from.y)
          ctx.lineTo(to.x, to.y)
        }
      }
    }
    ctx.stroke()
  }

  for (const [layerIndex, targets] of weights.entries()) {
    const progress = clamp(phase - layerIndex)
    const signaling = !reducedMotion && phase >= layerIndex && progress < 1
    if (!signaling) continue

    for (const [target, incoming] of targets.entries()) {
      const to = points[layerIndex + 1][target]
      for (const { source, weight } of incoming) {
        const from = points[layerIndex][source]
        const strength = Math.abs(weight) / 1.25
        const energy = activations[layerIndex][source] * strength
        const color = weight < 0 ? '206, 117, 154' : '120, 143, 248'
        if (energy < 0.23) continue
        const x = mix(from.x, to.x, progress)
        const y = mix(from.y, to.y, progress)
        const trail = Math.max(0, progress - 0.09)
        ctx.strokeStyle = `rgba(${color}, ${0.26 + energy * 0.52})`
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.moveTo(mix(from.x, to.x, trail), mix(from.y, to.y, trail))
        ctx.lineTo(x, y)
        ctx.stroke()
        ctx.fillStyle = `rgba(${color}, ${0.55 + energy * 0.45})`
        ctx.beginPath()
        ctx.arc(x, y, 1.6 + energy * 1.7, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  ctx.font = `${compact ? 8 : 10}px monospace`
  ctx.textBaseline = 'middle'
  for (const [layer, nodes] of points.entries()) {
    const last = layer === points.length - 1
    const arrival = clamp((phase - layer + 0.1) * 4.5)
    const color = last ? '255, 123, 154' : '143, 164, 255'

    for (const [index, node] of nodes.entries()) {
      const activation = activations[layer][index]
      const intensity = arrival * activation
      if (intensity > 0.2) {
        ctx.fillStyle = `rgba(${color}, ${intensity * 0.19})`
        ctx.beginPath()
        ctx.arc(node.x, node.y, 5 + intensity * 4, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.strokeStyle = `rgba(${color}, ${0.32 + intensity * 0.62})`
      ctx.fillStyle = `rgba(${color}, ${0.19 + intensity * 0.76})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(node.x, node.y, 1.55 + intensity * 1.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      if (last && index % 4 === 1 && arrival > 0.88) {
        ctx.textAlign = 'right'
        ctx.fillStyle = `rgba(${color}, ${0.45 + intensity * 0.44})`
        ctx.fillText(`${Math.round(activation * 100)}%`, node.x - 11, node.y + 13)
      }
    }
  }
}

export function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const surface = canvas
    const ctx = context
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let elapsed = 5.1
    let frame = 0
    let lastTime = 0
    let scroll = 0

    function paint() {
      if (!width || !height) return
      drawNetwork(ctx, width, height, motion.matches ? 0 : elapsed, scroll, motion.matches)
      surface.dataset.ready = 'true'
    }

    function animate(timestamp: number) {
      frame = 0
      if (motion.matches || document.hidden) {
        lastTime = 0
        return
      }
      if (!lastTime || timestamp - lastTime >= 38) {
        elapsed += lastTime ? Math.min(timestamp - lastTime, 55) / 1000 : 0
        scroll = window.scrollY / Math.max(1, height)
        lastTime = timestamp
        paint()
      }
      schedule()
    }

    function schedule() {
      if (!frame && !motion.matches && !document.hidden) {
        frame = window.requestAnimationFrame(animate)
      }
    }

    function resize() {
      width = surface.clientWidth
      height = surface.clientHeight
      const density = Math.min(window.devicePixelRatio || 1, 1.55)
      surface.width = Math.round(width * density)
      surface.height = Math.round(height * density)
      ctx.setTransform(density, 0, 0, density, 0, 0)
      paint()
      schedule()
    }

    function onVisibility() {
      if (document.hidden) {
        window.cancelAnimationFrame(frame)
        frame = 0
        lastTime = 0
      } else {
        schedule()
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(surface)
    motion.addEventListener('change', resize)
    document.addEventListener('visibilitychange', onVisibility)
    resize()

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      motion.removeEventListener('change', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div className="neural-background" aria-hidden="true">
      <canvas ref={canvasRef} className="neural-canvas" />
    </div>
  )
}
