'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  backward,
  createNetwork,
  forward,
  layerSizes,
  samples,
  trainBatch,
  type Network,
} from './neural-network-model'

const phaseDuration = 3000
const batchesPerCycle = 4
type Phase = 'forward' | 'backward'
type Training = {
  network: Network
  activations: number[][]
  deltas: number[][]
  previousWeights: number[][][] | null
  previousBiases: number[][] | null
  weightElapsed: number
  sampleIndex: number
  phase: Phase
  elapsed: number
}

type Point = { x: number; y: number }

function createTraining(): Training {
  const network = createNetwork()
  const { input, target } = samples[0]
  const activations = forward(network, input)
  return {
    network,
    activations,
    deltas: backward(network, activations, target),
    previousWeights: null,
    previousBiases: null,
    weightElapsed: phaseDuration,
    sampleIndex: 0,
    phase: 'forward',
    elapsed: 0,
  }
}

function advancePhase(training: Training) {
  if (training.phase === 'forward') {
    training.phase = 'backward'
    return
  }
  // Each visible cycle shows one example from the four-example batch. Every update
  // below runs the actual full-batch forward and backward computations.
  training.previousWeights = training.network.weights.map((layer) =>
    layer.map((weights) => [...weights]),
  )
  training.previousBiases = training.network.biases.map((layer) => [...layer])
  training.weightElapsed = 0
  for (let i = 0; i < batchesPerCycle; i++) trainBatch(training.network)
  training.sampleIndex = (training.sampleIndex + 1) % samples.length
  const sample = samples[training.sampleIndex]
  training.activations = forward(training.network, sample.input)
  training.deltas = backward(training.network, training.activations, sample.target)
  training.phase = 'forward'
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

function edgePoint(from: Point, to: Point, progress: number) {
  const t = progress
  const inverse = 1 - t
  const midpoint = (from.x + to.x) / 2
  return {
    x:
      inverse ** 3 * from.x +
      3 * inverse * inverse * t * midpoint +
      3 * inverse * t * t * midpoint +
      t ** 3 * to.x,
    y: from.y + (to.y - from.y) * t * t * (3 - 2 * t),
  }
}

function drawNetwork(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  training: Training,
  still: boolean,
) {
  context.setTransform(dpr, 0, 0, dpr, 0, 0)
  context.clearRect(0, 0, width, height)
  const compact = width < 460
  const margin = compact ? 26 : 45
  const radius = compact ? 17 : 23
  const horizontal = (width - margin * 2) / (layerSizes.length - 1)
  const top = compact ? 22 : 26
  const bottom = height - (compact ? 22 : 26)
  const center = (top + bottom) / 2
  const gap = (bottom - top) / 3
  const nodes = layerSizes.map((size, layer) =>
    Array.from({ length: size }, (_, index) => ({
      x: margin + layer * horizontal,
      y: center + (index - (size - 1) / 2) * gap,
    })),
  )
  const reverse = training.phase === 'backward'
  const phaseProgress = still ? 0.5 : Math.min(0.999, training.elapsed / phaseDuration)
  const span = phaseProgress * (layerSizes.length - 1)
  const activeEdge = Math.min(layerSizes.length - 2, Math.floor(span))
  const layerIndex = reverse ? layerSizes.length - 2 - activeEdge : activeEdge
  const travel = span - Math.floor(span)
  const selectedNeuronLayer = reverse ? layerIndex : layerIndex + 1
  const selectedNeuronCount = layerSizes[selectedNeuronLayer]
  const selectedNeuron = Math.min(
    selectedNeuronCount - 1,
    Math.floor(travel * selectedNeuronCount),
  )
  const signal = reverse ? '#65745b' : '#996139'
  const progress = training.previousWeights
    ? Math.min(1, training.weightElapsed / phaseDuration)
    : 1
  const easedProgress = progress * progress * (3 - 2 * progress)
  const displayWeights = training.network.weights.map((layer, layerIndex) =>
    layer.map((weights, toIndex) =>
      weights.map((weight, fromIndex) => {
        const previous = training.previousWeights?.[layerIndex][toIndex][fromIndex]
        return previous === undefined ? weight : previous + (weight - previous) * easedProgress
      }),
    ),
  )
  const displayBiases = training.network.biases.map((layer, layerIndex) =>
    layer.map((bias, neuron) => {
      const previous = training.previousBiases?.[layerIndex][neuron]
      return previous === undefined ? bias : previous + (bias - previous) * easedProgress
    }),
  )
  const maxWeight = Math.max(1, ...displayWeights.flat(2).map(Math.abs))
  context.lineCap = 'round'

  displayWeights.forEach((layer, index) => {
    layer.forEach((weights, toIndex) => {
      weights.forEach((weight, fromIndex) => {
        const from = nodes[index][fromIndex]
        const to = nodes[index + 1][toIndex]
        const strength = Math.min(1, Math.abs(weight) / maxWeight)
        const active = index === layerIndex
        const gradient = Math.abs(
          training.deltas[index][toIndex] * training.activations[index][fromIndex],
        )
        const activation = Math.abs(training.activations[index][fromIndex] * weight)
        const intensity = Math.min(1, (reverse ? gradient * 5 : activation) + 0.12)
        const innerStart = { x: from.x + radius, y: from.y }
        const innerEnd = { x: to.x - radius, y: to.y }
        const selected = active && (reverse ? fromIndex : toIndex) === selectedNeuron
        const mid = (innerStart.x + innerEnd.x) / 2
        context.beginPath()
        context.moveTo(innerStart.x, innerStart.y)
        context.bezierCurveTo(mid, innerStart.y, mid, innerEnd.y, innerEnd.x, innerEnd.y)
        context.lineWidth = 0.6 + strength * 1.1
        context.strokeStyle = `rgba(116, 98, 77, ${0.16 + strength * 0.38})`
        context.stroke()
        if (active) {
          context.globalAlpha = 0.18 + intensity * 0.5
          context.lineWidth = 1 + intensity * 0.8
          context.strokeStyle = signal
          context.stroke()
          if (!still) {
            const point = edgePoint(innerStart, innerEnd, reverse ? 1 - travel : travel)
            context.globalAlpha = 0.45 + intensity * 0.55
            context.beginPath()
            context.arc(point.x, point.y, 2 + intensity * 1.25, 0, Math.PI * 2)
            context.fillStyle = signal
            context.fill()
          }
          context.globalAlpha = 1
        }
        if (selected) {
          const label = weight.toFixed(3)
          const labelPoint = edgePoint(innerStart, innerEnd, 0.5)
          context.font = `500 ${compact ? 9 : 10}px Inter, Arial, sans-serif`
          context.textAlign = 'center'
          context.textBaseline = 'middle'
          const labelWidth = context.measureText(label).width
          context.fillStyle = '#f8f5ee'
          context.fillRect(labelPoint.x - labelWidth / 2 - 2, labelPoint.y - 7, labelWidth + 4, 14)
          context.fillStyle = '#28251f'
          context.fillText(label, labelPoint.x, labelPoint.y)
        }
      })
    })
  })

  nodes.forEach((layer, index) => {
    const highlighted = reverse ? index === layerIndex + 1 : index === layerIndex
    layer.forEach((point, neuron) => {
      context.beginPath()
      context.arc(point.x, point.y, radius, 0, Math.PI * 2)
      context.fillStyle = '#f8f5ee'
      context.fill()
      context.lineWidth = highlighted ? 1.6 : 1
      context.strokeStyle = highlighted ? signal : '#a59b8a'
      context.stroke()
      if (highlighted) {
        context.beginPath()
        context.arc(point.x, point.y, radius + 4, 0, Math.PI * 2)
        context.strokeStyle = reverse ? '#65745b45' : '#99613945'
        context.lineWidth = 0.8
        context.stroke()
      }
      const activation = training.activations[index][neuron]
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.font = `500 ${compact ? 10 : 13}px Inter, Arial, sans-serif`
      context.fillStyle = '#28251f'
      context.fillText(index === 0 ? String(activation) : activation.toFixed(2), point.x, point.y - 3)
      if (index > 0) {
        const bias = displayBiases[index - 1][neuron]
        context.font = `500 ${compact ? 7 : 8}px Inter, Arial, sans-serif`
        context.fillStyle = '#726b60'
        context.fillText(
          `b${bias >= 0 ? '+' : ''}${bias.toFixed(2)}`,
          point.x,
          point.y + 10,
        )
      }
    })
  })
}

export function NeuralNetwork() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const figure = useRef<HTMLElement>(null)
  const training = useRef(createTraining())
  const reduced = useSyncExternalStore(motionSubscribe, motionSnapshot, serverMotionSnapshot)
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null)
  const playing = userPlaying ?? !reduced

  useEffect(() => {
    const element = canvas.current
    const wrapper = figure.current
    const context = element?.getContext('2d')
    if (!element || !wrapper || !context) return
    const model = training.current
    let width = 0,
      height = 0,
      dpr = 1
    let visible = true,
      frame = 0,
      timer = 0,
      last = 0

    function render() {
      if (width && height) drawNetwork(context!, width, height, dpr, model, reduced)
    }
    function advance(delta: number) {
      model.elapsed += delta
      if (model.previousWeights) {
        model.weightElapsed = Math.min(phaseDuration, model.weightElapsed + delta)
        if (model.weightElapsed === phaseDuration) {
          model.previousWeights = null
          model.previousBiases = null
        }
      }
      if (model.elapsed >= phaseDuration) {
        model.elapsed %= phaseDuration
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
  }, [playing, reduced])

  return (
    <figure
      className="neural-network"
      ref={figure}
      aria-label="Animated neural network showing activations, biases, and changing connection weights"
    >
      <div className="network-controls">
        <button
          className="network-toggle"
          type="button"
          onClick={() => setUserPlaying(!playing)}
          aria-label={playing ? 'Pause neural network' : 'Resume neural network'}
        >
          {playing ? (
            <Pause size={16} strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <Play size={16} strokeWidth={1.7} aria-hidden="true" />
          )}
        </button>
      </div>
      <canvas className="network-canvas" ref={canvas} aria-hidden="true" />
    </figure>
  )
}
