import { useEffect, useRef } from 'react'
import './HeroObsidianBrain.css'

// Deterministic PRNG so the brain graph stays balanced and reproducible across reloads
function createSeededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildObsidianBrainGraph() {
  const rand = createSeededRandom(20261214)
  const nodes = []
  const edges = []
  const edgeSet = new Set()

  const addNode = (x, y, z, region, weight = 1) => {
    const id = nodes.length
    nodes.push({
      id,
      x,
      y,
      z,
      region,
      weight,
      degree: 0,
      activation: 0,
      phase: rand() * Math.PI * 2,
    })
    return id
  }

  const addEdge = (a, b, kind = 'cortex') => {
    if (a === b) return
    const min = a < b ? a : b
    const max = a < b ? b : a
    const key = `${min}-${max}`
    if (edgeSet.has(key)) return
    edgeSet.add(key)
    edges.push({ a: min, b: max, kind })
    nodes[min].degree += 1
    nodes[max].degree += 1
  }

  const distSq = (n1, n2) => {
    const dx = n1.x - n2.x
    const dy = n1.y - n2.y
    const dz = n1.z - n2.z
    return dx * dx + dy * dy + dz * dz
  }

  // 1. Left & Right Cerebral Hemispheres (sculpted cortical shells with fissure + gyri folds)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const perHemisphere = 58

  for (const side of [-1, 1]) {
    for (let i = 0; i < perHemisphere; i += 1) {
      const t = (i + 0.5) / perHemisphere
      const rawY = 1 - 2 * t
      const ringR = Math.sqrt(Math.max(0, 1 - rawY * rawY))
      const theta = goldenAngle * i + (side === 1 ? 0.55 : 0)

      // Map unit sphere point onto one side (lateral hemisphere surface + flattened medial wall)
      let ux = Math.abs(Math.cos(theta) * ringR)
      const uy = rawY
      const uz = Math.sin(theta) * ringR

      // Flatten medial face near the longitudinal fissure while keeping outer cortex rounded
      ux = Math.pow(ux, 0.78)

      // Organic cortical folds (gyri/sulci undulations)
      const fold =
        1 +
        0.058 * Math.sin(uz * 6.5 + uy * 4.2 + side * 0.7) * Math.cos(ux * 5.8 - uz * 3.5)

      // Sculpt anatomical brain proportions (elongated front-to-back, curved crown, temporal bulge)
      const frontalFullness = uz > 0 ? 1 + 0.08 * uz : 1 - 0.04 * Math.abs(uz)
      const temporalBulge =
        uy > 0.02 && uz > -0.35 && uz < 0.45 && ux > 0.42
          ? 0.14 * Math.sin(((uz + 0.35) / 0.8) * Math.PI) * ux
          : 0
      const baseFlatten = uy > 0.42 ? 0.78 : 1

      const fissureGap = 0.075 + 0.025 * Math.max(0, -uy)
      const x = side * (fissureGap + (ux * 0.56 * frontalFullness + temporalBulge) * fold)
      const y = (uy * 0.64 * baseFlatten - 0.06 + (uz > 0.35 ? 0.03 : 0)) * fold
      const z = uz * 0.94 * fold

      const jitter = 0.022
      addNode(
        x + (rand() - 0.5) * jitter,
        y + (rand() - 0.5) * jitter,
        z + (rand() - 0.5) * jitter,
        side < 0 ? 'left-cortex' : 'right-cortex',
        0.9 + rand() * 0.35
      )
    }
  }

  // 2. Cerebellum (compact rear-lower bilateral cluster)
  const cerebellumCount = 18
  for (let i = 0; i < cerebellumCount; i += 1) {
    const side = i % 2 === 0 ? -1 : 1
    const idx = Math.floor(i / 2)
    const angle = (idx / (cerebellumCount / 2)) * Math.PI * 2 + side * 0.3
    const radial = 0.14 + (idx % 3) * 0.075
    const x = side * (0.08 + Math.abs(Math.cos(angle)) * radial + 0.09)
    const y = 0.46 + Math.sin(angle) * 0.12 + (rand() - 0.5) * 0.04
    const z = -0.58 - Math.cos(angle * 0.5) * 0.14 + (rand() - 0.5) * 0.08
    addNode(x, y, z, 'cerebellum', 0.85)
  }

  // 3. Corpus Callosum & Inner Obsidian Neural Hubs
  const hubStart = nodes.length
  const hubCoords = [
    [-0.14, -0.14, 0.34],
    [0.14, -0.14, 0.34],
    [-0.12, -0.18, 0.08],
    [0.12, -0.18, 0.08],
    [-0.13, -0.1, -0.18],
    [0.13, -0.1, -0.18],
    [-0.12, 0.06, -0.36],
    [0.12, 0.06, -0.36],
    [0, -0.02, 0.14],
    [0, 0.04, -0.12],
    [-0.3, 0.02, 0.18],
    [0.3, 0.02, 0.18],
    [-0.28, -0.06, -0.22],
    [0.28, -0.06, -0.22],
  ]
  for (const [hx, hy, hz] of hubCoords) {
    addNode(hx, hy, hz, 'hub', 1.45)
  }

  // 4. Subtle Brainstem Taproot
  const stemStart = nodes.length
  addNode(0, 0.42, -0.24, 'stem', 1.0)
  addNode(-0.04, 0.62, -0.26, 'stem', 0.85)
  addNode(0.04, 0.64, -0.24, 'stem', 0.85)
  addNode(0, 0.84, -0.27, 'stem', 0.72)

  // 5. Outer Obsidian Knowledge-Graph Satellites framing around the hero
  const satelliteCount = 20
  for (let i = 0; i < satelliteCount; i += 1) {
    const t = (i + 0.5) / satelliteCount
    const sy = (1 - 2 * t) * 0.85
    const r = Math.sqrt(Math.max(0.15, 1 - sy * sy))
    const theta = goldenAngle * i * 1.7 + 0.9
    const radiusScale = 1.2 + rand() * 0.3
    const x = Math.cos(theta) * r * 0.95 * radiusScale
    const y = sy * 0.78 * radiusScale
    const z = Math.sin(theta) * r * 1.05 * radiusScale
    addNode(x, y, z, 'satellite', 0.75 + rand() * 0.4)
  }

  // --- Connect Edges (Obsidian Graph + Neural Pathways) ---
  const connectNearest = (indices, targetIndices, k, maxDistSq, kind) => {
    for (const i of indices) {
      const candidates = []
      for (const j of targetIndices) {
        if (i === j) continue
        const d2 = distSq(nodes[i], nodes[j])
        if (d2 <= maxDistSq) {
          candidates.push({ j, d2 })
        }
      }
      candidates.sort((a, b) => a.d2 - b.d2)
      for (let n = 0; n < Math.min(k, candidates.length); n += 1) {
        addEdge(i, candidates[n].j, kind)
      }
    }
  }

  const leftIndices = []
  const rightIndices = []
  const cerebellumIndices = []
  const hubIndices = []
  const stemIndices = []
  const satelliteIndices = []

  for (const node of nodes) {
    if (node.region === 'left-cortex') leftIndices.push(node.id)
    else if (node.region === 'right-cortex') rightIndices.push(node.id)
    else if (node.region === 'cerebellum') cerebellumIndices.push(node.id)
    else if (node.region === 'hub') hubIndices.push(node.id)
    else if (node.region === 'stem') stemIndices.push(node.id)
    else if (node.region === 'satellite') satelliteIndices.push(node.id)
  }

  // Cortical local nerve mesh within each hemisphere
  connectNearest(leftIndices, leftIndices, 4, 0.24, 'cortex')
  connectNearest(rightIndices, rightIndices, 4, 0.24, 'cortex')

  // Cerebellum dense sub-network + links to rear cortex & stem
  connectNearest(cerebellumIndices, cerebellumIndices, 3, 0.14, 'cerebellum')
  connectNearest(cerebellumIndices, [...leftIndices, ...rightIndices], 1, 0.25, 'bridge')

  // Corpus callosum cross-hemisphere hub links
  for (let i = 0; i < 8; i += 2) {
    addEdge(hubStart + i, hubStart + i + 1, 'hub')
    if (i + 2 < 8) {
      addEdge(hubStart + i, hubStart + i + 2, 'hub')
      addEdge(hubStart + i + 1, hubStart + i + 3, 'hub')
    }
  }
  connectNearest(hubIndices, hubIndices, 3, 0.32, 'hub')
  connectNearest(hubIndices, [...leftIndices, ...rightIndices], 3, 0.34, 'bridge')

  // Subtle cross-fissure association fibers between medial cortex nodes
  const medialLeft = leftIndices.filter((id) => Math.abs(nodes[id].x) < 0.26)
  const medialRight = rightIndices.filter((id) => Math.abs(nodes[id].x) < 0.26)
  connectNearest(medialLeft, medialRight, 1, 0.2, 'bridge')

  // Brainstem chain
  addEdge(stemStart, stemStart + 1, 'stem')
  addEdge(stemStart, stemStart + 2, 'stem')
  addEdge(stemStart + 1, stemStart + 3, 'stem')
  addEdge(stemStart + 2, stemStart + 3, 'stem')
  connectNearest([stemStart], hubIndices, 2, 0.4, 'hub')
  connectNearest([stemStart], cerebellumIndices, 2, 0.3, 'cerebellum')

  // Outer obsidian satellite tethers back to nearest cortex/hub nodes
  connectNearest(satelliteIndices, [...leftIndices, ...rightIndices], 2, 0.85, 'satellite')
  connectNearest(satelliteIndices, satelliteIndices, 1, 0.9, 'satellite')

  // Build adjacency map for nerve-pulse propagation
  const adjacency = Array.from({ length: nodes.length }, () => [])
  edges.forEach((edge, edgeIdx) => {
    adjacency[edge.a].push({ edgeIdx, to: edge.b })
    adjacency[edge.b].push({ edgeIdx, to: edge.a })
  })

  // Seed active nerve impulses
  const pulses = []
  const pulseCount = 22
  for (let i = 0; i < pulseCount; i += 1) {
    const edgeIdx = Math.floor(rand() * edges.length)
    const edge = edges[edgeIdx]
    const forward = rand() > 0.5
    pulses.push({
      edgeIdx,
      from: forward ? edge.a : edge.b,
      to: forward ? edge.b : edge.a,
      t: rand(),
      speed: 0.42 + rand() * 0.58,
      hueMix: rand(), // blends between ice-white and obsidian violet-lavender
    })
  }

  return { nodes, edges, adjacency, pulses }
}

function HeroObsidianBrain({ visible = true }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const graph = buildObsidianBrainGraph()
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = container.clientWidth || window.innerWidth
    let height = container.clientHeight || window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = container.clientWidth || window.innerWidth
      height = container.clientHeight || window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    // Smooth mouse parallax across viewport
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 }
    const handlePointerMove = (e) => {
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }
    const handlePointerLeave = () => {
      pointer.targetX = 0
      pointer.targetY = 0
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerleave', handlePointerLeave)

    // Pause animation when Hero scrolls off-screen or tab is hidden
    let isInView = true
    let isTabVisible = !document.hidden

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.02 }
    )
    observer.observe(container)

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    let rotY = 0.45
    let rotX = 0.2
    let elapsed = 0
    let lastTime = performance.now()
    let rafId = null

    const projected = new Array(graph.nodes.length)

    const drawFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      if (isInView && isTabVisible) {
        if (!prefersReducedMotion) {
          elapsed += dt
          rotY += 0.145 * dt
          pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 3.5)
          pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 3.5)
        }

        const currentRotY = rotY + pointer.x * 0.24
        const currentRotX =
          rotX + Math.sin(elapsed * 0.42) * 0.065 - pointer.y * 0.18
        const currentRotZ = Math.cos(elapsed * 0.31) * 0.035

        const cosY = Math.cos(currentRotY)
        const sinY = Math.sin(currentRotY)
        const cosX = Math.cos(currentRotX)
        const sinX = Math.sin(currentRotX)
        const cosZ = Math.cos(currentRotZ)
        const sinZ = Math.sin(currentRotZ)

        ctx.clearRect(0, 0, width, height)

        const cx = width * 0.5
        const cy = height * 0.48
        const brainScale = Math.min(width * 0.43, height * 0.46)
        const cameraDist = 3.25

        // Soft obsidian ambient depth aura behind the brain
        const aura = ctx.createRadialGradient(cx, cy, brainScale * 0.08, cx, cy, brainScale * 1.35)
        aura.addColorStop(0, 'rgba(124, 108, 212, 0.075)')
        aura.addColorStop(0.45, 'rgba(92, 84, 158, 0.035)')
        aura.addColorStop(1, 'rgba(10, 10, 10, 0)')
        ctx.fillStyle = aura
        ctx.fillRect(0, 0, width, height)

        // Hero center text-zone attenuation so typography stays razor-sharp
        const safeRx = Math.min(width * 0.27, 360)
        const safeRy = Math.min(height * 0.24, 210)
        const getReadabilityFactor = (px, py) => {
          const nx = (px - cx) / Math.max(1, safeRx)
          const ny = (py - (cy - 12)) / Math.max(1, safeRy)
          const dist = Math.sqrt(nx * nx + ny * ny)
          if (dist >= 1.25) return 1
          const t = Math.max(0, Math.min(1, (dist - 0.25) / 1.0))
          return 0.44 + t * 0.56
        }

        // 1. Project all 3D neurons
        for (let i = 0; i < graph.nodes.length; i += 1) {
          const node = graph.nodes[i]

          // Subtle organic cortical breathing
          const breathe = 1 + Math.sin(elapsed * 0.9 + node.phase) * 0.012
          const bx = node.x * breathe
          const by = node.y * breathe
          const bz = node.z * breathe

          // Yaw (Y) -> Pitch (X) -> subtle Roll (Z)
          const x1 = bx * cosY + bz * sinY
          const z1 = -bx * sinY + bz * cosY
          const y2 = by * cosX - z1 * sinX
          const z2 = by * sinX + z1 * cosX
          const x3 = x1 * cosZ - y2 * sinZ
          const y3 = x1 * sinZ + y2 * cosZ

          const perspective = cameraDist / (cameraDist - z2)
          const px = cx + x3 * brainScale * perspective
          const py = cy + y3 * brainScale * perspective

          // Decay neural activation smoothly
          if (!prefersReducedMotion && node.activation > 0) {
            node.activation = Math.max(0, node.activation - dt * 1.15)
          }

          const depthNorm = Math.max(0, Math.min(1, (z2 + 1.25) / 2.5))
          projected[i] = {
            px,
            py,
            pz: z2,
            perspective,
            depthNorm,
            readability: getReadabilityFactor(px, py),
          }
        }

        // 2. Draw Obsidian Neural Edges
        for (let i = 0; i < graph.edges.length; i += 1) {
          const edge = graph.edges[i]
          const pA = projected[edge.a]
          const pB = projected[edge.b]
          const avgDepth = (pA.depthNorm + pB.depthNorm) * 0.5
          const avgReadability = (pA.readability + pB.readability) * 0.5
          const activationBoost = Math.max(graph.nodes[edge.a].activation, graph.nodes[edge.b].activation)

          let baseAlpha = 0.055 + avgDepth * 0.145
          let lineWidth = 0.55 + avgDepth * 0.55

          if (edge.kind === 'hub') {
            baseAlpha *= 1.35
            lineWidth *= 1.15
          } else if (edge.kind === 'satellite') {
            baseAlpha *= 0.65
            lineWidth *= 0.85
          }

          const alpha = Math.min(0.62, (baseAlpha + activationBoost * 0.22) * avgReadability)
          const r = Math.round(168 + avgDepth * 56 + activationBoost * 30)
          const g = Math.round(160 + avgDepth * 58 + activationBoost * 34)
          const b = Math.round(218 + avgDepth * 34)

          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
          ctx.lineWidth = lineWidth
          ctx.beginPath()
          ctx.moveTo(pA.px, pA.py)
          ctx.lineTo(pB.px, pB.py)
          ctx.stroke()
        }

        // 3. Update & Draw Live Nerve Impulses (firing signals traveling along edges)
        if (!prefersReducedMotion) {
          for (let i = 0; i < graph.pulses.length; i += 1) {
            const pulse = graph.pulses[i]
            pulse.t += pulse.speed * dt

            if (pulse.t >= 1) {
              const arrivedNode = graph.nodes[pulse.to]
              arrivedNode.activation = 1

              const neighbors = graph.adjacency[pulse.to]
              if (neighbors && neighbors.length > 0) {
                const forwardOptions = neighbors.filter((n) => n.to !== pulse.from)
                const pool = forwardOptions.length > 0 ? forwardOptions : neighbors
                const pick = pool[Math.floor(Math.random() * pool.length)]
                pulse.from = pulse.to
                pulse.to = pick.to
                pulse.edgeIdx = pick.edgeIdx
                pulse.t = 0
                pulse.speed = 0.42 + Math.random() * 0.6
              } else {
                const nextIdx = Math.floor(Math.random() * graph.edges.length)
                const nextEdge = graph.edges[nextIdx]
                pulse.edgeIdx = nextIdx
                pulse.from = nextEdge.a
                pulse.to = nextEdge.b
                pulse.t = 0
              }
            }

            const pFrom = projected[pulse.from]
            const pTo = projected[pulse.to]
            const headT = pulse.t
            const tailT = Math.max(0, headT - 0.3)

            const hx = pFrom.px + (pTo.px - pFrom.px) * headT
            const hy = pFrom.py + (pTo.py - pFrom.py) * headT
            const tx = pFrom.px + (pTo.px - pFrom.px) * tailT
            const ty = pFrom.py + (pTo.py - pFrom.py) * tailT

            const depth = pFrom.depthNorm + (pTo.depthNorm - pFrom.depthNorm) * headT
            const readability = getReadabilityFactor(hx, hy)
            const intensity = (0.35 + depth * 0.65) * readability

            // Luminous nerve filament trail
            const grad = ctx.createLinearGradient(tx, ty, hx, hy)
            grad.addColorStop(0, 'rgba(154, 138, 240, 0)')
            grad.addColorStop(
              0.6,
              pulse.hueMix > 0.45
                ? `rgba(182, 166, 255, ${(intensity * 0.55).toFixed(3)})`
                : `rgba(218, 224, 248, ${(intensity * 0.5).toFixed(3)})`
            )
            grad.addColorStop(1, `rgba(255, 255, 255, ${(intensity * 0.92).toFixed(3)})`)

            ctx.strokeStyle = grad
            ctx.lineWidth = 1.15 + depth * 1.15
            ctx.beginPath()
            ctx.moveTo(tx, ty)
            ctx.lineTo(hx, hy)
            ctx.stroke()

            // Nerve impulse head spark
            const sparkR = 1.4 + depth * 1.4
            ctx.fillStyle = `rgba(255, 255, 255, ${(intensity * 0.95).toFixed(3)})`
            ctx.beginPath()
            ctx.arc(hx, hy, sparkR, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // 4. Draw Depth-Sorted Neurons (Obsidian degree-weighted nodes + firing bloom)
        const sortedIndices = graph.nodes.map((n) => n.id).sort((a, b) => projected[a].pz - projected[b].pz)

        for (let idx = 0; idx < sortedIndices.length; idx += 1) {
          const node = graph.nodes[sortedIndices[idx]]
          const p = projected[node.id]

          const degreeBonus = Math.min(1.6, node.degree * 0.14)
          const baseRadius = (1.1 + degreeBonus * 0.55) * node.weight * (0.65 + p.depthNorm * 0.7)
          const radius = baseRadius + node.activation * 1.15
          const alpha = Math.min(
            0.95,
            (0.14 + p.depthNorm * 0.58 + node.activation * 0.35) * p.readability
          )

          // Soft obsidian halo for hub nodes or actively firing neurons
          if (node.region === 'hub' || node.activation > 0.15 || node.degree >= 5) {
            const haloR = radius * (2.8 + node.activation * 2.2)
            const haloAlpha = (0.06 + node.activation * 0.24) * p.readability * (0.4 + p.depthNorm * 0.6)
            const halo = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, haloR)
            halo.addColorStop(0, `rgba(186, 170, 255, ${haloAlpha.toFixed(3)})`)
            halo.addColorStop(1, 'rgba(186, 170, 255, 0)')
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(p.px, p.py, haloR, 0, Math.PI * 2)
            ctx.fill()
          }

          // Node core
          const isActivated = node.activation > 0.2
          ctx.fillStyle = isActivated
            ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            : `rgba(226, 224, 245, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(p.px, p.py, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    rafId = requestAnimationFrame(drawFrame)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`hero-brain ${visible ? 'hero-brain--visible' : ''}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="hero-brain__canvas" />
    </div>
  )
}

export default HeroObsidianBrain
