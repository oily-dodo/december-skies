import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'december-skies',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'december-skies', plugin: 'december-skies', glass: false },
  surface: 'desktop',
} as const

for (const [model, words] of [
  ['claude-haiku-5-5', 'pale moon'],
  ['claude-sonnet-5-6', 'golden moon'],
  ['claude-opus-5-6', 'starry sky'],
  ['claude-fable-5-2', 'violet sky'],
  ['some-other-model', 'golden moon'],
] as const) {
  test(`${model} draws its own scene`, async ($, on) => {
    on('session.model', () => ({ value: model }))
    on('theme.set', () => ({ value: { isDrawn: true, requestId: 'theme' } }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))

    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    const ui = await $.ui.mount(BACKDROP)
    const svg = await ui.find({ type: 'Svg' })

    expect(String(svg?.props.alt)).toContain(words)
    expect(String(svg?.props.source).length).toBeLessThan(120000)
    await ui.unmount()
  })
}
