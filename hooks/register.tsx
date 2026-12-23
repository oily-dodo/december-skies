import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { sceneFor, type Variant } from './scene'

// A night scene, so the look is dark in both of the app's modes.
const { theme, problems } = makeColors({
  label: 'December Skies',
  only: 'dark',
  roles: { accent: '#e8a94f', danger: '#e07a70', success: '#86b98a', warning: '#d9a441', pro: '#a99ad6' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1826',
        'surface-1': '#132033',
        'surface-2': '#18283d',
        'surface-3': '#1c2d44',
        'text-primary': '#eef3fa',
        'text-secondary': '#c5d2e3',
        'text-muted': '#9fb0c6',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'december-skies', glass: { blur: 7, tint: '#08111f', opacity: 0.6 } },
}

// See-through backing under the words: the scene shows, and the text stays clear.
const STYLE: ThemeStyle = {
  AssistantMessage: { color: '#f6f9fd', backgroundColor: '#0b1523a8', radius: 12, paddingX: 16, paddingY: 12 },
  UserMessage: { color: '#ffffff', backgroundColor: '#21344fbf', radius: 12 },
  ToolUse: { color: '#dde6f2', backgroundColor: '#0b152399', radius: 8, paddingX: 8 },
}

// Shades the middle of the scene, where the conversation sits, and leaves the edges clear.
const VEIL =
  '<defs><linearGradient id="veil" x1="0" y1="0" x2="1" y2="0">' +
  '<stop offset="0" stop-color="#050c17" stop-opacity="0"/><stop offset="0.24" stop-color="#050c17" stop-opacity="0.55"/>' +
  '<stop offset="0.76" stop-color="#050c17" stop-opacity="0.55"/><stop offset="1" stop-color="#050c17" stop-opacity="0"/>' +
  '</linearGradient></defs><rect width="1600" height="900" fill="url(#veil)"/></svg>'

const ALT: Record<Variant, string> = {
  haiku: 'A quiet snowy village under a pale moon',
  sonnet: 'A snowy village under a golden moon',
  opus: 'A snowy village under a deep blue, starry sky',
  fable: 'A snowy village under a violet sky, its windows glowing',
}

// A model this mod doesn't know draws the Sonnet scene.
export function variantFor(model: string): Variant {
  const id = model.toLowerCase()
  if (id.includes('haiku')) return 'haiku'
  if (id.includes('opus')) return 'opus'
  if (id.includes('fable')) return 'fable'
  return 'sonnet'
}

export const register: Register = on => {
  let variant: Variant = 'sonnet'
  const scenes = new Map<Variant, string>()

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    variant = variantFor(await $.session.model())
    // An older app refuses `style`; it still gets the colors and the scene.
    const set = await $.theme.set({ ...LOOK, style: STYLE }).catch(() => $.theme.set(LOOK))

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('classic.PostModelSwitch', ($, e, next) => {
    const chosen = variantFor(e.to_model)

    if (chosen !== variant) {
      variant = chosen
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  // Catches a model change that sent no switch event.
  on('prompt.submit', async ($, e, next) => {
    const chosen = variantFor(await $.session.model())

    if (chosen !== variant) {
      variant = chosen
      $.ui.invalidate('ui.render')
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const scene = scenes.get(variant) ?? sceneFor(variant).replace('</svg>', VEIL)
    scenes.set(variant, scene)

    return <Svg source={scene} alt={ALT[variant]} isInteractive={false} />
  })
}
