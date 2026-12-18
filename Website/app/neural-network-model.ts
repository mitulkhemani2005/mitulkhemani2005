// A small fully connected network trained on the four XOR examples.
export const layerSizes = [2, 4, 3, 1] as const
export const samples = [
  { input: [0, 1], target: 1 },
  { input: [1, 1], target: 0 },
  { input: [1, 0], target: 1 },
  { input: [0, 0], target: 0 },
]

export type Network = {
  weights: number[][][]
  biases: number[][]
}

export function createNetwork(): Network {
  let seed = 42
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const weights = layerSizes.slice(1).map((size, layer) => {
    const limit = Math.sqrt(6 / (layerSizes[layer] + size))
    return Array.from({ length: size }, () =>
      Array.from({ length: layerSizes[layer] }, () => (random() * 2 - 1) * limit),
    )
  })
  const biases = layerSizes
    .slice(1)
    .map((size) => Array.from({ length: size }, () => (random() - 0.5) * 0.15))
  return { weights, biases }
}

function sigmoid(value: number) {
  return 1 / (1 + Math.exp(-value))
}

export function forward(network: Network, input: number[]) {
  const activations = [input]
  network.weights.forEach((layer, index) => {
    const previous = activations[index]
    const outputLayer = index === network.weights.length - 1
    activations.push(
      layer.map((weights, neuron) => {
        const value = weights.reduce(
          (total, weight, i) => total + weight * previous[i],
          network.biases[index][neuron],
        )
        return outputLayer ? sigmoid(value) : Math.tanh(value)
      }),
    )
  })
  return activations
}

// A sigmoid output with binary cross-entropy has the derivative prediction - target.
export function backward(network: Network, activations: number[][], target: number) {
  const last = network.weights.length - 1
  const deltas: number[][] = Array.from({ length: last + 1 }, () => [])
  deltas[last] = [activations[last + 1][0] - target]
  for (let layer = last - 1; layer >= 0; layer--) {
    deltas[layer] = activations[layer + 1].map((activation, neuron) => {
      const incoming = deltas[layer + 1].reduce(
        (sum, delta, next) => sum + network.weights[layer + 1][next][neuron] * delta,
        0,
      )
      return incoming * (1 - activation * activation)
    })
  }
  return deltas
}

export function batchLoss(network: Network) {
  const total = samples.reduce((sum, { input, target }) => {
    const prediction = Math.min(1 - 1e-8, Math.max(1e-8, forward(network, input).at(-1)![0]))
    return sum - (target * Math.log(prediction) + (1 - target) * Math.log(1 - prediction))
  }, 0)
  return total / samples.length
}

export function trainBatch(network: Network, rate = 0.7) {
  const gradients = network.weights.map((layer) => layer.map((weights) => weights.map(() => 0)))
  const biasGradients = network.biases.map((layer) => layer.map(() => 0))
  for (const { input, target } of samples) {
    const activations = forward(network, input)
    const deltas = backward(network, activations, target)
    deltas.forEach((layer, index) => {
      layer.forEach((delta, neuron) => {
        biasGradients[index][neuron] += delta
        activations[index].forEach((activation, i) => {
          gradients[index][neuron][i] += delta * activation
        })
      })
    })
  }
  const scale = rate / samples.length
  network.weights.forEach((layer, index) => {
    layer.forEach((weights, neuron) => {
      network.biases[index][neuron] -= scale * biasGradients[index][neuron]
      weights.forEach((weight, i) => {
        weights[i] = weight - scale * gradients[index][neuron][i]
      })
    })
  })
}
