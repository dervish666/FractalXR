import './landing.css'
import { THEMES } from '../flame/palettes'
import type { Vec3 } from '../flame/types'
import { ART_STYLES, MODES, SITE_CONFIG, type ModeEntry } from './config'
import { mountHeroFlame, type HeroFlameHandle } from './heroFlame'

function rgbCss(c: Vec3): string {
  const r = Math.round(Math.max(0, Math.min(1, c[0])) * 255)
  const g = Math.round(Math.max(0, Math.min(1, c[1])) * 255)
  const b = Math.round(Math.max(0, Math.min(1, c[2])) * 255)
  return `rgb(${r}, ${g}, ${b})`
}

function themeGradient(colors: Vec3[], angleDeg: number): string {
  const stops = colors.map((c, idx) => {
    const pct = colors.length === 1 ? 0 : Math.round((idx / (colors.length - 1)) * 100)
    return `${rgbCss(c)} ${pct}%`
  })
  return `linear-gradient(${angleDeg}deg, ${stops.join(', ')})`
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function main(): void {
  const root = document.documentElement

  // ---------------------------------------------------------------------------
  // 1. Live WebGL2 Hero Fractal Flame
  // ---------------------------------------------------------------------------
  const heroCanvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null
  const heroStage = document.getElementById('hero-stage')
  const heroPresetName = document.getElementById('hero-preset-name')
  const heroNextBtn = document.getElementById('hero-next') as HTMLButtonElement | null
  const heroThemeBtn = document.getElementById('hero-theme') as HTMLButtonElement | null
  const heroPauseBtn = document.getElementById('hero-pause') as HTMLButtonElement | null

  let heroFlame: HeroFlameHandle | null = null
  let activeThemeIdx = 0

  if (heroCanvas && heroStage) {
    heroFlame = mountHeroFlame(heroCanvas, heroStage, (name) => {
      if (heroPresetName) heroPresetName.textContent = name
    })
    if (!heroFlame) {
      // Graceful fallback when WebGL2 float buffers are unavailable
      const hud = heroStage.querySelector('.hero-hud') as HTMLElement | null
      if (hud) hud.style.display = 'none'
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Lightbox
  // ---------------------------------------------------------------------------
  const lightbox = document.getElementById('lightbox')
  const lightboxImg = document.getElementById('lightbox-img') as HTMLImageElement | null
  const lightboxCap = document.getElementById('lightbox-caption')
  const lightboxClose = document.getElementById('lightbox-close')
  const lightboxBg = document.getElementById('lightbox-close-bg')

  const openLightbox = (src: string, caption: string): void => {
    if (!lightbox || !lightboxImg || !lightboxCap) return
    lightboxImg.src = src
    lightboxImg.alt = caption
    lightboxCap.textContent = caption
    lightbox.hidden = false
    document.body.style.overflow = 'hidden'
  }

  const closeLightbox = (): void => {
    if (!lightbox) return
    lightbox.hidden = true
    document.body.style.overflow = ''
  }

  lightboxClose?.addEventListener('click', closeLightbox)
  lightboxBg?.addEventListener('click', closeLightbox)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox()
  })

  document.querySelectorAll<HTMLButtonElement>('[data-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.lightbox
      if (src) openLightbox(src, btn.dataset.lightboxTitle ?? '')
    })
  })

  // ---------------------------------------------------------------------------
  // 3. Interactive 5-Mode Wrist-Menu Showcase
  // ---------------------------------------------------------------------------
  const modePanel = document.getElementById('mode-panel')
  const modeTabsEl = document.getElementById('mode-tabs')
  const modeMainImg = document.getElementById('mode-main-img') as HTMLImageElement | null
  const modeShotLabel = document.getElementById('mode-shot-label')
  const modeShotCaption = document.getElementById('mode-shot-caption')
  const modeThumbsEl = document.getElementById('mode-thumbs')
  const modeCountLabel = document.getElementById('mode-count-label')
  const modeHeadline = document.getElementById('mode-headline')
  const modeSummary = document.getElementById('mode-summary')
  const modeSpecsEl = document.getElementById('mode-specs')
  const modeFeaturesEl = document.getElementById('mode-features')
  const modeZoomTrigger = document.getElementById('mode-zoom-trigger')

  let activeMode: ModeEntry = MODES[0]
  let activeShotIdx = 0

  const renderShot = (mode: ModeEntry, shotIdx: number): void => {
    activeShotIdx = shotIdx
    const shot = mode.shots[shotIdx] ?? mode.shots[0]
    if (modeMainImg) {
      modeMainImg.src = shot.src
      modeMainImg.alt = `${mode.name} — ${shot.label}`
    }
    if (modeShotLabel) modeShotLabel.textContent = shot.label
    if (modeShotCaption) modeShotCaption.textContent = shot.caption
    modeThumbsEl?.querySelectorAll<HTMLButtonElement>('.shot-thumb').forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === shotIdx))
    })
  }

  const selectMode = (idx: number): void => {
    const mode = MODES[idx] ?? MODES[0]
    activeMode = mode
    root.style.setProperty('--accent', mode.accent)
    if (modePanel) modePanel.dataset.mode = mode.key

    modeTabsEl?.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === idx))
    })

    if (modeCountLabel) modeCountLabel.textContent = mode.countLabel
    if (modeHeadline) modeHeadline.textContent = mode.headline
    if (modeSummary) modeSummary.textContent = mode.summary

    if (modeSpecsEl) {
      modeSpecsEl.replaceChildren(...mode.specs.map((s) => el('span', 'spec-pill', s)))
    }

    if (modeFeaturesEl) {
      modeFeaturesEl.replaceChildren(
        ...mode.features.map((f) => {
          const card = el('div', 'feature-card')
          card.append(el('h4', undefined, f.title), el('p', undefined, f.body))
          return card
        }),
      )
    }

    if (modeThumbsEl) {
      const thumbNodes = mode.shots.map((shot, sIdx) => {
        const btn = el('button', 'shot-thumb')
        btn.type = 'button'
        btn.setAttribute('aria-pressed', String(sIdx === 0))
        const img = el('img')
        img.src = shot.src
        img.alt = `${mode.name} ${shot.label}`
        img.loading = 'lazy'
        img.width = 320
        img.height = 180
        btn.append(img, el('span', undefined, shot.label))
        btn.addEventListener('click', () => renderShot(mode, sIdx))
        return btn
      })
      modeThumbsEl.replaceChildren(...thumbNodes)
    }

    renderShot(mode, 0)
  }

  if (modeTabsEl) {
    const tabs = MODES.map((m, i) => {
      const btn = el('button', 'mode-tab')
      btn.type = 'button'
      btn.setAttribute('role', 'tab')
      btn.setAttribute('aria-selected', String(i === 0))
      btn.style.setProperty('--tab-accent', m.accent)
      btn.append(el('span', undefined, m.name), el('span', 'mode-tab-dot'))
      btn.addEventListener('click', () => selectMode(i))
      return btn
    })
    modeTabsEl.replaceChildren(...tabs)
    selectMode(0)
  }

  modeZoomTrigger?.addEventListener('click', () => {
    const shot = activeMode.shots[activeShotIdx] ?? activeMode.shots[0]
    openLightbox(shot.src, `${activeMode.name} · ${shot.label} — ${shot.caption}`)
  })

  // ---------------------------------------------------------------------------
  // 4. Interactive Art Style Comparator
  // ---------------------------------------------------------------------------
  const styleMainImg = document.getElementById('style-main-img') as HTMLImageElement | null
  const styleActiveName = document.getElementById('style-active-name')
  const styleActiveNote = document.getElementById('style-active-note')
  const stylePillsEl = document.getElementById('style-pills')
  const styleZoomTrigger = document.getElementById('style-zoom-trigger')

  let activeStyleIdx = 0

  const selectStyle = (idx: number): void => {
    activeStyleIdx = idx
    const style = ART_STYLES[idx] ?? ART_STYLES[0]
    if (styleMainImg) {
      styleMainImg.src = style.src
      styleMainImg.alt = `Mandelbrot coast rendered in ${style.name} style`
    }
    if (styleActiveName) styleActiveName.textContent = style.name
    if (styleActiveNote) styleActiveNote.textContent = style.note
    stylePillsEl?.querySelectorAll<HTMLButtonElement>('.style-pill').forEach((p, i) => {
      p.setAttribute('aria-selected', String(i === idx))
    })
  }

  if (stylePillsEl) {
    const pills = ART_STYLES.map((st, i) => {
      const btn = el('button', 'style-pill')
      btn.type = 'button'
      btn.setAttribute('role', 'tab')
      btn.setAttribute('aria-selected', String(i === 0))
      btn.append(el('span', 'style-pill-name', st.name), el('span', 'style-pill-cat', st.category))
      btn.addEventListener('click', () => selectStyle(i))
      return btn
    })
    stylePillsEl.replaceChildren(...pills)
    selectStyle(0)
  }

  styleZoomTrigger?.addEventListener('click', () => {
    const st = ART_STYLES[activeStyleIdx] ?? ART_STYLES[0]
    openLightbox(st.src, `${st.name} style — ${st.note}`)
  })

  // ---------------------------------------------------------------------------
  // 5. Interactive 26 Colour Themes (Live Spine + Live Hero Flame Recolour)
  // ---------------------------------------------------------------------------
  const themeGrid = document.getElementById('theme-grid')
  const activeThemeName = document.getElementById('active-theme-name')

  const selectTheme = (idx: number): void => {
    const safeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length
    activeThemeIdx = safeIdx
    const theme = THEMES[safeIdx]
    // Spine flows top-to-bottom from brightest highlight to deep shadow (matching wrist menu)
    const reversed = [...theme.colors].reverse()
    root.style.setProperty('--spine-gradient', themeGradient(reversed, 180))
    if (activeThemeName) activeThemeName.textContent = theme.name
    themeGrid?.querySelectorAll<HTMLButtonElement>('.theme-chip').forEach((chip, i) => {
      chip.setAttribute('aria-pressed', String(i === safeIdx))
    })
    heroFlame?.setTheme(safeIdx)
  }

  if (themeGrid) {
    const chips = THEMES.map((t, i) => {
      const btn = el('button', 'theme-chip')
      btn.type = 'button'
      btn.setAttribute('aria-pressed', String(i === 0))
      const swatch = el('span', 'theme-swatch')
      swatch.style.background = themeGradient(t.colors, 90)
      btn.append(swatch, el('span', 'theme-name', t.name))
      btn.addEventListener('click', () => selectTheme(i))
      return btn
    })
    themeGrid.replaceChildren(...chips)
    selectTheme(0)
  }

  // Hero HUD buttons
  heroNextBtn?.addEventListener('click', () => {
    heroFlame?.nextPreset()
  })
  heroThemeBtn?.addEventListener('click', () => {
    selectTheme(activeThemeIdx + 1)
  })
  heroPauseBtn?.addEventListener('click', () => {
    if (!heroFlame) return
    const paused = heroFlame.togglePause()
    heroPauseBtn.textContent = paused ? 'Play' : 'Pause'
    heroPauseBtn.setAttribute('aria-pressed', String(paused))
  })

  // ---------------------------------------------------------------------------
  // 6. Auto-promote SideQuest / Horizon Store CTAs once URLs are configured
  // ---------------------------------------------------------------------------
  if (SITE_CONFIG.sidequestUrl) {
    const sqBtn = document.getElementById('cta-sidequest') as HTMLAnchorElement | null
    const sqStatus = document.getElementById('sq-status')
    const sqDesc = document.getElementById('sq-desc')
    if (sqBtn) {
      sqBtn.href = SITE_CONFIG.sidequestUrl
      sqBtn.textContent = 'Get on SideQuest ↗'
      sqBtn.className = 'btn btn-primary btn-full'
    }
    if (sqStatus) {
      sqStatus.textContent = 'Early Access Live'
      sqStatus.className = 'status-pill status-live'
    }
    if (sqDesc) {
      sqDesc.textContent =
        'Install FractalXR directly from SideQuest with one click and receive automatic update alerts on new releases.'
    }
  }

  if (SITE_CONFIG.horizonStoreUrl) {
    const hBtn = document.getElementById('cta-horizon') as HTMLAnchorElement | null
    const hStatus = document.getElementById('horizon-status')
    const hDesc = document.getElementById('horizon-desc')
    if (hBtn) {
      hBtn.href = SITE_CONFIG.horizonStoreUrl
      hBtn.textContent = 'Get on Meta Horizon Store ↗'
      hBtn.className = 'btn btn-primary btn-full'
    }
    if (hStatus) {
      hStatus.textContent = 'Available Now'
      hStatus.className = 'status-pill status-live'
    }
    if (hDesc) {
      hDesc.textContent =
        'Install FractalXR straight from the Meta Horizon Store on Quest 3 and Quest 3S.'
    }
  }
}

main()
