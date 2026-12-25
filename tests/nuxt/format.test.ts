import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

// 13 Dec 2026, 19:30 in Phnom Penh.
const EVENT = '2026-12-13T12:30:00Z'

/** Renders `web | export`: the display format and the company format, as a page would. */
async function shown(pick: (f: ReturnType<typeof useFormat>) => string) {
  const Probe = defineComponent(() => {
    const web = useFormat()
    const exported = useFormat({ company: true })
    return () => h('p', `${pick(web)} | ${pick(exported)}`)
  })
  return (await mountSuspended(Probe)).text()
}

describe('date and time settings', () => {
  afterEach(() => {
    const { setFormatSettings, setUserFormat } = useFormatSettings()
    setFormatSettings(null)
    setUserFormat(null)
  })

  it('uses the defaults before anything is loaded', async () => {
    expect(await shown(f => f.dateTime(EVENT))).toBe('13 Dec 2026, 19:30 | 13 Dec 2026, 19:30')
  })

  it('shows the person\'s own format on the web and the company\'s in exports', async () => {
    const { setFormatSettings, setUserFormat } = useFormatSettings()
    setFormatSettings({ dateFormat: 'YYYY-MM-DD', timeFormat: '24h', timeZone: 'Asia/Phnom_Penh' })
    setUserFormat({ dateFormat: 'MMM D, YYYY', timeFormat: '12h' })

    expect(await shown(f => f.dateTime(EVENT))).toBe('Dec 13, 2026, 7:30 PM | 2026-12-13, 19:30')
  })

  it('follows the company for anything the person hasn\'t chosen', async () => {
    const { setFormatSettings, setUserFormat } = useFormatSettings()
    setFormatSettings({ dateFormat: 'MMM D, YYYY', timeFormat: '12h' })
    setUserFormat({ timeFormat: '24h' })

    expect(await shown(f => f.dateTime(EVENT))).toBe('Dec 13, 2026, 19:30 | Dec 13, 2026, 7:30 PM')
  })

  it('keeps the company time zone for everyone', async () => {
    const { setFormatSettings, setUserFormat } = useFormatSettings()
    setFormatSettings({ timeZone: 'Asia/Tokyo' })
    setUserFormat({ timeZone: 'UTC' } as never)

    expect(await shown(f => f.time(EVENT))).toBe('21:30 | 21:30')
  })
})
