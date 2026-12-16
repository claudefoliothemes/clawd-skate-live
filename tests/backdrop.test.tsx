import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'clawd-skate-live',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'clawd-skate-live', plugin: 'clawd-skate-live', glass: { blur: 0, tint: '#0a0818', opacity: 0.36 } },
} as const

test('the backdrop draws its scene on desktop and mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })

    expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
    await ui.unmount()
  }
})
