/**
 * Central site configuration and mode/style catalog for fractalxr.uk.
 *
 * When the SideQuest or Meta Horizon Store listings go live, drop the URL into
 * `sidequestUrl` or `horizonStoreUrl` below — the CTAs switch automatically from
 * status badges to live store links.
 */
export const SITE_CONFIG = {
  version: '0.10.0',
  packageId: 'uk.fractalxr.app',
  /** Set to the live SideQuest listing URL once published (e.g. 'https://sidequestvr.com/app/...') */
  sidequestUrl: '' as string,
  /** Set to the live Meta Horizon Store URL once approved */
  horizonStoreUrl: '' as string,
  sidequestSetupUrl: 'https://sidequestvr.com/setup-howto',
  releasesUrl: 'https://github.com/dervish666/FractalXR/releases',
  githubUrl: 'https://github.com/dervish666/FractalXR',
  issuesUrl: 'https://github.com/dervish666/FractalXR/issues',
  privacyUrl: '/privacy.html',
}

export type ModeKey = 'flame' | 'bulb' | 'ground' | 'tree' | 'ifs'

export interface ModeShot {
  src: string
  label: string
  caption: string
}

export interface ModeEntry {
  key: ModeKey
  name: string
  accent: string
  countLabel: string
  headline: string
  summary: string
  specs: string[]
  features: { title: string; body: string }[]
  shots: ModeShot[]
}

/**
 * Mode definitions — accent colours match MODE_TINT in godot/scripts/xr/wrist_menu.gd.
 */
export const MODES: ModeEntry[] = [
  {
    key: 'flame',
    name: 'FLAME',
    accent: '#FF8A3D',
    countLabel: '13 presets · ~1M GPU points',
    headline: 'A million glowing points breathing within arm’s reach.',
    summary:
      'The 3D IFS chaos game computed live on the Quest 3 GPU. Every preset melts smoothly into the next — breed two together, mutate a favourite, or expand it until the whole room dissolves into a galaxy.',
    specs: ['13 morphing presets', 'Up to 1.05M points', 'Live breed & mutate', 'Real-time sky bake'],
    features: [
      {
        title: 'GALAXY',
        body: 'Expands the living flame around you over 8 seconds to 24 metres across, clearing points right near your eyes so you stand comfortably inside.',
      },
      {
        title: 'ECHOES',
        body: 'Hangs 4 or 8 living copies around your space — from glowing lanterns 3 m away to giants 40 m out — tracking every morph and palette shift.',
      },
      {
        title: 'LIVE SKY BAKE',
        body: 'Bakes the flame on show into a 360° panorama behind any mode, or switch to Ember, Nautilus or Geode pre-baked skies.',
      },
    ],
    shots: [
      {
        src: '/media/flame-vortex.webp',
        label: 'Vortex',
        caption: 'Vortex preset — ~1M live chaos-game points with log-density tone mapping.',
      },
      {
        src: '/media/flame-ember.webp',
        label: 'Ember',
        caption: 'Ember preset — swirling volumetric filaments you can grab, spin and pass through.',
      },
      {
        src: '/media/flame-galaxy.webp',
        label: 'Galaxy',
        caption: 'GALAXY mode — the flame grows to 24 m across so you stand inside the nebula.',
      },
      {
        src: '/media/flame-orchid.webp',
        label: 'Orchid',
        caption: 'Orchid preset — smooth continuous morphing with zero hard cuts between forms.',
      },
    ],
  },
  {
    key: 'bulb',
    name: 'BULB',
    accent: '#B48CFF',
    countLabel: '21 forms · 4 live renderers',
    headline: 'Sculptural 3D fractals you hold like objects — then step inside.',
    summary:
      'Twenty-one Mandelbulbs, Mandelboxes and quaternion Julia forms that open hand-sized in front of you. Switch on the fly between soft Gaussian splats, solid meshed sculptures, glowing slice contours or a raymarched surface.',
    specs: ['21 3D fractal forms', 'Splats / Solid / Lines / Marched', 'Measured interior rooms', '12 surface finishes'],
    features: [
      {
        title: 'FOUR RENDERERS',
        body: 'Toggle between soft depth-sorted Gaussian splats, an on-headset SOLID mesh with baked lighting, glowing LINES contour slices, and a live raymarched DE surface.',
      },
      {
        title: 'STEP INSIDE',
        body: 'Pull both grips apart or hit ENTER to jump straight into a measured chamber inside the bulb’s architecture.',
      },
      {
        title: 'SCULPTURAL FINISHES',
        body: 'Dress solid and marched bulbs in chrome, jade, opal, frost, verdigris, neon or hand-drawn pencil shading.',
      },
    ],
    shots: [
      {
        src: '/media/bulb-chrome.webp',
        label: 'Classic · Chrome',
        caption: 'Classic Mandelbulb meshed on the headset and rendered in Chrome finish.',
      },
      {
        src: '/media/bulb-jade.webp',
        label: 'Mandelbox · Jade',
        caption: 'Mandelbox architectural cavities in carved Jade finish.',
      },
      {
        src: '/media/bulb-splat.webp',
        label: 'Gaussian Splats',
        caption: 'Soft depth-sorted Gaussian splats — the default glowing particle renderer.',
      },
      {
        src: '/media/bulb-neon.webp',
        label: 'Marched · Neon',
        caption: 'Raymarched distance-estimate surface in Neon contour style.',
      },
    ],
  },
  {
    key: 'ground',
    name: 'GROUND',
    accent: '#3DD9C4',
    countLabel: '8 families × Julia twins',
    headline: 'An infinite escape-time landscape stretching to the horizon — or wrapping overhead.',
    summary:
      'Stand on a living fractal floor across eight mathematical families (Mandelbrot, Burning Ship, Tricorn, Celtic, Perpendicular, Buffalo, Cubic, Quartic), each paired with its Julia twin. Walk, glide, zoom around your feet, or bend the plane into a sky-dome.',
    specs: ['8 escape-time families', 'Live Julia twins', 'Bowl & full Globe wrap', '3D Orbit bead chain'],
    features: [
      {
        title: 'SPHERE & GLOBE',
        body: 'Curl the floor up into a 2 m bowl meeting a Mandelbrot sky — or wrap the entire infinite plane overhead into a seamless globe with infinity at the zenith.',
      },
      {
        title: 'WALK, GLIDE & ZOOM',
        body: 'Walk with the left stick, zoom around your feet with the right, or point at a distant bay and pull the trigger to glide there gently.',
      },
      {
        title: '3D ORBIT TRACE',
        body: 'Turn on ORBIT to hang the complex-plane trajectory of the point under your controller right in the air as a glowing chain of beads.',
      },
    ],
    shots: [
      {
        src: '/media/ground-flat.webp',
        label: 'Mandelbrot Horizon',
        caption: 'Mandelbrot coast running to the horizon under an aurora fractal sky.',
      },
      {
        src: '/media/ground-globe.webp',
        label: 'Globe Wrap',
        caption: 'GLOBE curls the whole infinite plane over your head into one continuous sphere.',
      },
      {
        src: '/media/ground-valley.webp',
        label: 'Seahorse Vault',
        caption: 'Inside Seahorse Valley wrapped overhead in Globe mode.',
      },
      {
        src: '/media/ground-seahorse.webp',
        label: 'Coast & Relief',
        caption: '3D relief elevation along the fractal boundary with live deep zoom.',
      },
    ],
  },
  {
    key: 'tree',
    name: 'TREE',
    accent: '#8BE05C',
    countLabel: '13 species · up to 500 trees',
    headline: 'Living fractal forests that grow from the roots and sway in one wind.',
    summary:
      'Thirteen procedural tree species — from oak, willow and sakura to baobab and crystal — grown as real 3D geometry. Point at the ground to plant a tree and watch its recursive ferns, bushes and fungi sprout around the trunk, or walk an endless avenue of 500.',
    specs: ['13 fractal species', 'Point-and-plant groves', 'Recursive undergrowth', 'Endless 500-tree WALK'],
    features: [
      {
        title: 'FRACTAL UNDERGROWTH',
        body: 'Every near tree grows its own bed of recursive woody bushes, Barnsley ferns, golden-angle sedge, woodland mushrooms and moss cushions.',
      },
      {
        title: 'AVENUE & ENDLESS WALK',
        body: 'Sow 30 to 500 trees down an illuminated path. Hold a trigger to glide forward at your chosen pace behind a comfort tunnel and rest lattice.',
      },
      {
        title: 'FRACTAL BARK & FLOOR',
        body: 'Wrap every branch in fractal veins or Julia-set lace, and lay a glowing fractal floor with fallen leaves beneath the trunks.',
      },
    ],
    shots: [
      {
        src: '/media/tree-grove.webp',
        label: 'Oak Grove',
        caption: 'Golden fractal oak with undergrowth beds beneath an aurora fractal sky.',
      },
      {
        src: '/media/tree-sakura.webp',
        label: 'Sakura',
        caption: 'Sakura species swaying in the unified wind field with glowing foliage.',
      },
      {
        src: '/media/tree-avenue.webp',
        label: '500-Tree Avenue',
        caption: 'AVENUE sows up to 500 fractal trees along an endless walkway with fractal bark and floor.',
      },
      {
        src: '/media/tree-undergrowth.webp',
        label: 'Undergrowth Macro',
        caption: 'Close-up of recursive bushes, ferns, sedge and woodland fungi around a veined trunk.',
      },
    ],
  },
  {
    key: 'ifs',
    name: 'IFS',
    accent: '#6FB8FF',
    countLabel: '20 sculptures · live hand editing',
    headline: 'Mirrored architectural geometry you reshape with your hands and dive into forever.',
    summary:
      'Twenty recursive frame sculptures — from Sierpinski gaskets and Menger sponges to Gothic cathedrals and twisted pagodas. Grab transform handles in mid-air to bend the recursion live, switch to room scale, or dive infinitely down through self-similar copies.',
    specs: ['20 recursive sculptures', 'Live hand-handle EDIT', 'Tabletop or room scale', 'Infinite DIVE & Echoes'],
    features: [
      {
        title: 'LIVE HAND EDITING',
        body: 'Turn on EDIT, pull a trigger on any transform handle, and drag or twist in 3D space — the entire recursive sculpture rebuilds around your hand live.',
      },
      {
        title: 'INFINITE DIVE',
        body: 'Hold a trigger and the sculpture swells until the sub-copy you were gazing at becomes the new hero, continuing endlessly inward.',
      },
      {
        title: 'FAMILY ECHOES',
        body: 'Places sibling and ancestor copies out to 20× scale around the room along the sculpture’s own mathematical maps.',
      },
    ],
    shots: [
      {
        src: '/media/ifs-cathedral.webp',
        label: 'Cathedral',
        caption: 'Cathedral recursive frame sculpture at tabletop scale.',
      },
      {
        src: '/media/ifs-menger.webp',
        label: 'Room-Scale Menger',
        caption: 'SIZE set to room scale — stand inside a towering Menger structure with head-clearing cutouts.',
      },
      {
        src: '/media/ifs-gasket.webp',
        label: 'Sierpinski Gasket',
        caption: 'Five-sided glowing tubes with shared joints across every recursion depth.',
      },
      {
        src: '/media/ifs-iridescent.webp',
        label: 'Iridescent + Echoes',
        caption: 'Iridescent finish surrounded by recursive Family Echoes floating in the void.',
      },
    ],
  },
]

export interface ArtStyleEntry {
  id: string
  name: string
  category: 'Base' | 'Stylised' | 'Finish'
  src: string
  note: string
}

export const ART_STYLES: ArtStyleEntry[] = [
  {
    id: 'natural',
    name: 'Natural',
    category: 'Base',
    src: '/media/style-natural.webp',
    note: 'Clean relief shading directly from the active 26-theme colour ramp.',
  },
  {
    id: 'opal',
    name: 'Opal',
    category: 'Finish',
    src: '/media/style-opal.webp',
    note: 'Pearlescent colour-shifting shimmer across slopes and fractal ridges.',
  },
  {
    id: 'neon',
    name: 'Neon',
    category: 'Stylised',
    src: '/media/style-neon.webp',
    note: 'Luminous contour ribbons etched over a deep dark matte interior.',
  },
  {
    id: 'circuit',
    name: 'Circuit',
    category: 'Stylised',
    src: '/media/style-circuit.webp',
    note: 'Copper traces, glowing vias and etched topographic board contours.',
  },
  {
    id: 'chrome',
    name: 'Chrome',
    category: 'Finish',
    src: '/media/style-chrome.webp',
    note: 'High-polish metallic reflections across every crease and spire.',
  },
  {
    id: 'iridescent',
    name: 'Iridescent',
    category: 'Finish',
    src: '/media/style-iridescent.webp',
    note: 'Full-spectrum oil-slick Fresnel shift as you move your head.',
  },
  {
    id: 'magma',
    name: 'Magma',
    category: 'Finish',
    src: '/media/style-magma.webp',
    note: 'Incandescent white-hot fractal ridges cooling into volcanic stone.',
  },
  {
    id: 'pencil',
    name: 'Pencil',
    category: 'Stylised',
    src: '/media/style-pencil.webp',
    note: 'Fine graphite contour drafting over warm paper grain.',
  },
]
