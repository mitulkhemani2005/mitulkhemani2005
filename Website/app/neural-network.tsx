'use client'

import { Pause, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createNetwork, trainBatch, type Network } from './neural-network-model'

const phaseDuration = 3000
const batchesPerCycle = 4
type Phase = 'forward' | 'backward'
type Training = { network: Network; phase: Phase; elapsed: number }
type Point = { x: number; y: number }
type PortraitGraph = { paths: Point[][] }

function createTraining(): Training {
  return { network: createNetwork(), phase: 'forward', elapsed: 0 }
}

function advancePhase(training: Training) {
  if (training.phase === 'forward') {
    training.phase = 'backward'
    return
  }
  for (let i = 0; i < batchesPerCycle; i++) trainBatch(training.network)
  training.phase = 'forward'
}

function createPortraitGraph(image: HTMLImageElement): PortraitGraph | null {
  const source = document.createElement('canvas')
  source.width = image.naturalWidth
  source.height = image.naturalHeight
  const context = source.getContext('2d', { willReadFrequently: true })
  if (!context) return null

  context.drawImage(image, 0, 0)
  const { data } = context.getImageData(0, 0, source.width, source.height)
  const xStep = Math.max(38, Math.round(source.width / 20))
  const yStep = Math.max(38, Math.round(source.height / 23))
  const rows: Point[][] = []
  let seed = 23
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let y = yStep * 0.35; y < source.height - yStep * 0.15; y += yStep) {
    const row: Point[] = []
    for (let x = xStep * 0.45; x < source.width - xStep * 0.2; x += xStep) {
      const sampleX = Math.max(
        0,
        Math.min(source.width - 1, Math.round(x + (random() - 0.5) * xStep * 0.35)),
      )
      const sampleY = Math.max(
        0,
        Math.min(source.height - 1, Math.round(y + (random() - 0.5) * yStep * 0.2)),
      )
      const alpha = data[(sampleY * source.width + sampleX) * 4 + 3]
      if (alpha > 70) row.push({ x: sampleX / source.width, y: sampleY / source.height })
    }
    if (row.length >= 2) rows.push(row.sort((a, b) => a.x - b.x))
  }

  const origin = rows.findIndex((row) => row.length >= 5)
  if (origin < 0 || rows.length - origin < 8) return null

  const paths: Point[][] = []
  const pathCount = 18
  for (let index = 0; index < pathCount; index++) {
    const firstRow = rows[origin]
    let current = firstRow[Math.round((index / (pathCount - 1)) * (firstRow.length - 1))]
    const path = [current]
    for (let rowIndex = origin; rowIndex < rows.length - 1; rowIndex++) {
      const candidates = [...rows[rowIndex + 1]]
        .sort((a, b) => Math.abs(a.x - current.x) - Math.abs(b.x - current.x))
        .slice(0, Math.min(4, rows[rowIndex + 1].length))
      if (!candidates.length) break
      current = candidates[Math.floor(random() * candidates.length)]
      path.push(current)
    }
    if (path.length >= 8) paths.push(path)
  }

  return paths.length ? { paths } : null
}

function pointAlong(path: Point[], position: number, left: number, top: number, size: number) {
  const scaled = Math.max(0, Math.min(0.999999, position)) * (path.length - 1)
  const segment = Math.floor(scaled)
  const amount = scaled - segment
  const from = path[segment]
  const to = path[segment + 1]
  return {
    x: left + (from.x + (to.x - from.x) * amount) * size,
    y: top + (from.y + (to.y - from.y) * amount) * size,
  }
}

function drawNetwork(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  graph: PortraitGraph | null,
  training: Training,
  still: boolean,
) {
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  context.clearRect(0, 0, width, height)
  if (!graph) return

  const size = Math.min(width, height)
  const left = (width - size) / 2
  const top = (height - size) / 2
  const forward = training.phase === 'forward'
  const progress = still ? 0.5 : Math.min(0.999, training.elapsed / phaseDuration)
  const directionProgress = forward ? progress : 1 - progress
  const radius = Math.max(1.55, size / 185)
  const pulseCount = graph.paths.length

  graph.paths.forEach((path, index) => {
    const position = (directionProgress + index / pulseCount) % 1
    const point = pointAlong(path, position, left, top, size)
    const trail = pointAlong(
      path,
      Math.max(0, Math.min(1, position + (forward ? -0.05 : 0.05))),
      left,
      top,
      size,
    )

    context.beginPath()
    context.moveTo(trail.x, trail.y)
    context.lineTo(point.x, point.y)
    context.lineWidth = Math.max(0.9, size / 460)
    context.strokeStyle = `rgba(40, 37, 31, ${forward ? 0.6 : 0.52})`
    context.stroke()

    for (let trailIndex = 2; trailIndex >= 0; trailIndex--) {
      const offset = trailIndex * 0.024
      const trailPosition = position + (forward ? -offset : offset)
      if (trailPosition < 0 || trailPosition > 1) continue
      const signal = pointAlong(path, trailPosition, left, top, size)
      context.globalAlpha = 1 - trailIndex * 0.27
      context.beginPath()
      context.arc(signal.x, signal.y, radius * (trailIndex === 0 ? 1.4 : 0.9), 0, Math.PI * 2)
      context.fillStyle = '#f8f5ee'
      context.fill()
      context.lineWidth = Math.max(0.6, size / 700)
      context.strokeStyle = '#28251f'
      context.stroke()
      context.beginPath()
      context.arc(signal.x, signal.y, radius * 0.56, 0, Math.PI * 2)
      context.fillStyle = '#28251f'
      context.fill()
    }
    context.globalAlpha = 1
  })
}

function motionSubscribe(callback: () => void) {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
function motionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
function serverMotionSnapshot() {
  return false
}

export function NeuralNetwork() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const figure = useRef<HTMLElement>(null)
  const portrait = useRef<HTMLImageElement>(null)
  const graph = useRef<PortraitGraph | null>(null)
  const training = useRef<Training>(createTraining())
  const reduced = useSyncExternalStore(motionSubscribe, motionSnapshot, serverMotionSnapshot)
  const [portraitReady, setPortraitReady] = useState(false)
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null)
  const playing = userPlaying ?? !reduced

  useEffect(() => {
    const image = portrait.current
    if (!image) return
    function buildGraph() {
      const loadedImage = portrait.current
      if (!loadedImage?.naturalWidth) return
      graph.current = createPortraitGraph(loadedImage)
      setPortraitReady(true)
    }
    if (image.complete) buildGraph()
    else image.addEventListener('load', buildGraph)
    return () => image.removeEventListener('load', buildGraph)
  }, [])

  useEffect(() => {
    const element = canvas.current
    const wrapper = figure.current
    const context = element?.getContext('2d')
    const portraitGraph = graph.current
    if (!element || !wrapper || !context || !portraitReady || !portraitGraph) return
    const model = training.current
    let width = 0,
      height = 0,
      dpr = 1
    let visible = true,
      frame = 0,
      timer = 0,
      last = 0

    function render() {
      if (width && height) drawNetwork(context!, width, height, dpr, portraitGraph, model, reduced)
    }
    function advance(delta: number) {
      model.elapsed += delta
      while (model.elapsed >= phaseDuration) {
        model.elapsed -= phaseDuration
        advancePhase(model)
      }
    }
    function active() {
      return playing && visible && document.visibilityState === 'visible'
    }
    function stop() {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      frame = 0
      timer = 0
      last = 0
    }
    function animate(time: number) {
      frame = 0
      if (!active()) return
      if (last) advance(Math.min(100, time - last))
      last = time
      render()
      schedule()
    }
    function schedule() {
      if (!active()) return
      if (reduced) {
        if (!timer)
          timer = window.setTimeout(() => {
            timer = 0
            advance(phaseDuration)
            render()
            schedule()
          }, phaseDuration)
      } else if (!frame) frame = requestAnimationFrame(animate)
    }
    function visibilityChanged() {
      if (active()) schedule()
      else stop()
    }
    const resize = new ResizeObserver(() => {
      width = element!.clientWidth
      height = element!.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      element!.width = Math.round(width * dpr)
      element!.height = Math.round(height * dpr)
      render()
    })
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      visibilityChanged()
    })
    resize.observe(element)
    intersection.observe(wrapper)
    document.addEventListener('visibilitychange', visibilityChanged)
    schedule()
    return () => {
      stop()
      resize.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', visibilityChanged)
    }
  }, [playing, portraitReady, reduced])

  return (
    <figure className="neural-network" ref={figure}>
      <div className="network-controls">
        <button
          className="network-toggle"
          type="button"
          onClick={() => setUserPlaying(!playing)}
          aria-label={
            playing ? 'Pause neural portrait animation' : 'Play neural portrait animation'
          }
        >
          {playing ? (
            <Pause size={16} strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <Play size={16} strokeWidth={1.7} aria-hidden="true" />
          )}
        </button>
      </div>
      <div className="network-art">
        <Image
          className="network-portrait"
          ref={portrait}
          src="/mitul-neural-face.webp"
          alt="Black-and-white neural mesh portrait of Mitul Khemani"
          width={1254}
          height={1254}
          sizes="(max-width: 739px) 76vw, (max-width: 1000px) 43vw, 445px"
          unoptimized
          priority
        />
        <canvas className="network-canvas" ref={canvas} aria-hidden="true" />
      </div>
    </figure>
  )
}
