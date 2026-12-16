import type { ElementConstructor, EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

const SCENE_NAME = 'clawd-skate-live'

const { theme, problems } = makeColors({
  label: 'Clawd Skate Live',
  only: 'dark',
  roles: { accent: '#ee8059', danger: '#ff6b7a', success: '#6fdcb0', warning: '#ffd06b', pro: '#8c9cff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e0b1f',
        'surface-1': '#141028',
        'surface-2': '#1a1632',
        'surface-3': '#221d3d',
        'text-primary': '#f5f0f4',
        'text-secondary': '#d3ccdd',
        'text-muted': '#9a92ae',
      },
    },
  },
})

// On Windows the backdrop shows only with Settings > Personalization > Colors > Transparency
// effects on (anthropics/claude-code#109853). No blur on the glass: blurring a moving backdrop
// costs CPU on every change underneath.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#0a0818', opacity: 0.36 } },
}

// The theme's sound. It is numbers, never a recording: the desktop app makes it from these layers
// of tones and noise once the person turns theme sound on with the speaker in the title bar.
// Typed off ThemeSetArgs, so the numbers are checked wherever this Claude Code knows sound.
type Sound = ThemeSetArgs extends { sound?: infer Known } ? NonNullable<Known> : object
const SOUND: Sound = { ambience: { reverb: 0.5, layers: [{ wave: 'pink', drone: true, gain: 0.07, filter: { type: 'bandpass', hz: 240, to: 520 }, tremolo: { hz: 1.4, depth: 0.5 } }, { wave: 'sine', drone: true, notes: ['D2'], gain: 0.05, tremolo: { hz: 1.4, depth: 0.6 } }, { wave: 'sine', notes: ['D4', 'F4', 'A4', 'C5', 'E5'], scatter: 0.022, attack: 0.006, release: 1.8, gain: 0.06 }] }, cues: { click: { reverb: 0.3, layers: [{ wave: 'pink', attack: 0.001, release: 0.07, gain: 0.22, filter: { type: 'bandpass', hz: 1500 } }, { wave: 'sine', notes: ['A4', 'D5'], attack: 0.003, release: 0.3, gain: 0.13 }] }, send: { reverb: 0.4, layers: [{ wave: 'sine', notes: ['D5', 'A5', 'D6'], step: 0.06, attack: 0.003, release: 0.4, gain: 0.15 }] }, done: { reverb: 0.5, layers: [{ wave: 'sine', notes: ['D5', 'F5', 'A5', 'D6'], step: 0.09, attack: 0.004, release: 1, gain: 0.14 }] }, ask: { reverb: 0.4, layers: [{ wave: 'sine', notes: ['A5', 'C6'], step: 0.16, attack: 0.003, release: 0.6, gain: 0.15 }] }, error: { reverb: 0.3, layers: [{ wave: 'sine', notes: ['D3'], glide: -5, attack: 0.01, release: 0.5, gain: 0.28 }] } } }
// Set once a Claude Code from before theme sound has refused it.
let isSoundRefused = false

// The theme stands for the session; re-send it when a client attaches so one that joined late gets it.
async function applyLook($: EngineInterface): Promise<void> {
  let set: Awaited<ReturnType<EngineInterface['theme']['set']>> | undefined
  if (!isSoundRefused) {
    try {
      set = await $.theme.set({ ...LOOK, sound: SOUND } as ThemeSetArgs)
    } catch {
      isSoundRefused = true
    }
  }
  set ??= await $.theme.set(LOOK)

  $.ui.status(set.isDrawn ? undefined : set.reason)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await applyLook($)

    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const result = await next(e)

    await applyLook($)

    return result
  })

  // Drawn once, as a plain image (cheaper than isInteractive's frame); the scene's own CSS moves it.
  // Never redraw it on a timer: each redraw blanks the backdrop and slows the app.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const still = <Svg source={SCENE} alt="A pixel-art city street at night with a large moon, lit windows, and neon signs, and an orange blocky Clawd in sunglasses and a blue backwards cap riding a teal skateboard along the sidewalk" />
    // A shader (./shader.ts) draws the scene live on the GPU and answers the pointer. A Claude Code
    // from before shaders gives no Shader, and the Svg is then the whole scene; the app also falls
    // back to it under Reduce Motion or on a weak GPU, so it is a finished picture by itself.
    // The engine finds the file by reading this source: the element must be named Shader and the
    // path written out as a string.
    const { Shader } = $.ui.resolve(e) as unknown as { Shader?: ElementConstructor<{ module: string }> }

    return Shader === undefined ? still : <Shader module="./shader.ts">{still}</Shader>
  })
}
