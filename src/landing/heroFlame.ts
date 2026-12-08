import { PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { Compositor } from '../engine/Compositor'
import { FlamePoints } from '../engine/FlamePoints'
import { Simulation } from '../engine/Simulation'
import { encodeFlame } from '../flame/encode'
import { interpolateGenome, smoothstep } from '../flame/morph'
import { Palette } from '../flame/palette'
import { THEMES } from '../flame/palettes'
import { GALLERY } from '../flame/presets'
import type { FlameGenome, Vec3 } from '../flame/types'

export interface HeroFlameHandle {
  nextPreset: () => string
  setTheme: (themeIndex: number) => void
  togglePause: () => boolean
  getPresetName: () => string
  dispose: () => void
}

const FEATURED_INDICES = [3, 0, 1, 2, 5, 6, 7] // Vortex, Ember, Aurora, Nautilus, Glacier, Orchid, Helix
const MORPH_DURATION_S = 3.2
const HOLD_DURATION_S = 9.5
const SIM_GRID = 256 // 65,536 live GPU particles — fast and velvety on desktop & mobile GPUs

/**
 * Runs FractalXR's actual WebGL2 chaos-game flame renderer inside the hero canvas.
 * Automatically pauses when scrolled out of view or when the tab is hidden, and
 * returns null cleanly when WebGL2 float targets are unavailable so the CSS fallback
 * render shines with zero error chrome.
 */
export function mountHeroFlame(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  onPresetChange: (name: string) => void,
): HeroFlameHandle | null {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    })
  } catch {
    return null
  }

  const gl = renderer.getContext()
  if (!(gl instanceof WebGL2RenderingContext) || !gl.getExtension('EXT_color_buffer_float')) {
    renderer.dispose()
    return null
  }

  renderer.setClearColor(0x05060a, 1)

  const sim = new Simulation(SIM_GRID)
  let featuredPos = 0
  let currentGenome: FlameGenome = cloneWithPalette(GALLERY[FEATURED_INDICES[0]])
  let morphFrom: FlameGenome | null = null
  let morphTo: FlameGenome | null = null
  let morphElapsed = 0
  let holdElapsed = 0
  let overrideColors: Vec3[] | null = null

  const palette = new Palette(currentGenome.palette)
  const flamePoints = new FlamePoints(SIM_GRID, palette.texture, currentGenome.pointBrightness)
  const compositor = new Compositor({
    exposure: currentGenome.brightness * 1.18,
    gamma: currentGenome.gamma,
    k2: currentGenome.k2,
    hiDesat: currentGenome.highlightDesat,
  })

  const scene = new Scene()
  scene.add(flamePoints.points)

  const camera = new PerspectiveCamera(42, 16 / 9, 0.05, 50)
  // Frame the flame slightly right of centre on wide screens so the left-aligned hero
  // copy sits cleanly over dark breathing room while the fractal commands the stage.
  let yaw = 0.25
  let pitch = 0.14
  let targetYaw = yaw
  let targetPitch = pitch
  const dist = 2.65

  const applyGenome = (g: FlameGenome): void => {
    sim.setGenome(encodeFlame(g))
    palette.setColors(overrideColors ?? g.palette)
    flamePoints.setBrightness(g.pointBrightness)
    compositor.setToneParams({
      exposure: g.brightness * 1.18,
      gamma: g.gamma,
      k2: g.k2,
      hiDesat: g.highlightDesat,
    })
  }

  sim.setParams({ iterations: 5, reseedProb: 0.015 })
  applyGenome(currentGenome)
  sim.seed(renderer)
  // Warm up 18 chaos iterations so the very first visible frame is already a lush form
  for (let i = 0; i < 18; i++) sim.update(renderer, i)

  const resize = (): void => {
    const rect = container.getBoundingClientRect()
    const w = Math.max(2, Math.floor(rect.width))
    const h = Math.max(2, Math.floor(rect.height))
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Shift optical centre slightly left on wide viewports so the flame sits to the right
    if (w > 960) {
      camera.setViewOffset(w, h, -w * 0.16, 0, w, h)
    } else {
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()
    const rw = Math.max(2, Math.floor(w * dpr))
    const rh = Math.max(2, Math.floor(h * dpr))
    compositor.ensureSize(rw, rh, 0.85)
    flamePoints.setPointSize(Math.max(1.4, 2.0 * dpr))
  }

  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(container)

  // Pointer orbit + gentle parallax
  let dragging = false
  let lastX = 0
  let lastY = 0

  const onPointerDown = (e: PointerEvent): void => {
    if ((e.target as HTMLElement | null)?.closest('a, button')) return
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
    container.classList.add('is-dragging')
  }
  const onPointerMove = (e: PointerEvent): void => {
    if (!dragging) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
    targetYaw -= dx * 0.0065
    targetPitch = Math.max(-1.1, Math.min(1.1, targetPitch + dy * 0.0055))
  }
  const onPointerUp = (): void => {
    dragging = false
    container.classList.remove('is-dragging')
  }

  container.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)

  // Pause automatically when scrolled offscreen or tab hidden
  let inView = true
  let userPaused = reducedMotion
  let rafId = 0
  let frameCount = 18
  let lastTime = performance.now()

  const startMorphTo = (nextIdx: number): string => {
    featuredPos = ((nextIdx % FEATURED_INDICES.length) + FEATURED_INDICES.length) % FEATURED_INDICES.length
    const target = cloneWithPalette(GALLERY[FEATURED_INDICES[featuredPos]], overrideColors ?? undefined)
    morphFrom = currentGenome
    morphTo = target
    morphElapsed = 0
    holdElapsed = 0
    onPresetChange(target.name)
    return target.name
  }

  const drawFrame = (): void => {
    flamePoints.setStateTexture(sim.stateTexture)
    camera.position.set(
      dist * Math.cos(pitch) * Math.sin(yaw),
      dist * Math.sin(pitch),
      dist * Math.cos(pitch) * Math.cos(yaw),
    )
    camera.lookAt(0, 0, 0)

    renderer.setRenderTarget(compositor.hdrRT)
    renderer.clearColor()
    renderer.render(scene, camera)
    compositor.tonemap(renderer, null)
  }

  const tick = (now: number): void => {
    rafId = 0
    if (!inView || document.hidden) return

    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now

    if (!userPaused) {
      if (!dragging) targetYaw += dt * 0.14

      if (morphFrom && morphTo) {
        morphElapsed += dt
        const rawT = Math.min(1, morphElapsed / MORPH_DURATION_S)
        const blended = interpolateGenome(morphFrom, morphTo, smoothstep(rawT))
        currentGenome = blended
        applyGenome(blended)
        if (rawT >= 1) {
          currentGenome = morphTo
          morphFrom = null
          morphTo = null
        }
      } else {
        holdElapsed += dt
        if (holdElapsed >= HOLD_DURATION_S) {
          startMorphTo(featuredPos + 1)
        }
      }

      sim.update(renderer, frameCount++)
    }

    yaw += (targetYaw - yaw) * Math.min(1, dt * 8)
    pitch += (targetPitch - pitch) * Math.min(1, dt * 8)
    drawFrame()

    if (!userPaused || Math.abs(targetYaw - yaw) > 0.0005 || Math.abs(targetPitch - pitch) > 0.0005) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const ensureRunning = (): void => {
    if (!rafId && inView && !document.hidden) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(tick)
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting)
      if (inView) ensureRunning()
      else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    },
    { threshold: 0.05 },
  )
  io.observe(container)

  const onVis = (): void => {
    if (!document.hidden && inView) ensureRunning()
  }
  document.addEventListener('visibilitychange', onVis)

  // Render first crisp frame immediately and mark canvas active
  drawFrame()
  canvas.classList.add('is-live')
  onPresetChange(currentGenome.name)
  if (!userPaused) ensureRunning()

  return {
    nextPreset: () => {
      const name = startMorphTo(featuredPos + 1)
      if (userPaused) {
        // When paused, jump straight to target and render a few steps so the user sees it
        if (morphTo) {
          currentGenome = morphTo
          morphFrom = null
          morphTo = null
          applyGenome(currentGenome)
          for (let i = 0; i < 16; i++) sim.update(renderer, frameCount++)
          drawFrame()
        }
      } else {
        ensureRunning()
      }
      return name
    },
    setTheme: (themeIndex: number) => {
      const theme = THEMES[themeIndex]
      if (!theme) return
      overrideColors = theme.colors.map((c) => [c[0], c[1], c[2]] as Vec3)
      palette.setColors(overrideColors)
      if (userPaused) drawFrame()
    },
    togglePause: () => {
      userPaused = !userPaused
      if (!userPaused) ensureRunning()
      return userPaused
    },
    getPresetName: () => currentGenome.name,
    dispose: () => {
      if (rafId) cancelAnimationFrame(rafId)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      container.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      sim.dispose()
      renderer.dispose()
    },
  }
}

function cloneWithPalette(g: FlameGenome, colors?: Vec3[]): FlameGenome {
  return {
    ...g,
    palette: (colors ?? g.palette).map((c) => [c[0], c[1], c[2]] as Vec3),
  }
}
