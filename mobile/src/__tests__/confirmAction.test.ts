import { afterEach, describe, expect, it, vi } from 'vitest'

const { alertSpy, platformMock } = vi.hoisted(() => ({
  alertSpy: vi.fn(),
  platformMock: { OS: 'web' },
}))

vi.mock('react-native', () => ({
  Alert: { alert: alertSpy },
  Platform: platformMock,
}))

import { confirmAction } from '@/utils/confirmAction'

describe('confirmAction', () => {
  afterEach(() => {
    platformMock.OS = 'web'
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('uses globalThis.confirm on web and invokes onConfirm when accepted', () => {
    platformMock.OS = 'web'
    const confirmSpy = vi.fn().mockReturnValue(true)
    vi.stubGlobal('confirm', confirmSpy)
    const onConfirm = vi.fn()

    confirmAction({
      title: 'Wycofać zgłoszenie?',
      message: 'Tej operacji nie można cofnąć.',
      confirmLabel: 'Wycofaj',
      destructive: true,
      onConfirm,
    })

    expect(confirmSpy).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(alertSpy).not.toHaveBeenCalled()
  })

  it('does not invoke onConfirm on web when cancelled', () => {
    platformMock.OS = 'web'
    vi.stubGlobal('confirm', vi.fn().mockReturnValue(false))
    const onConfirm = vi.fn()

    confirmAction({
      title: 'Wycofać zgłoszenie?',
      message: 'Tej operacji nie można cofnąć.',
      confirmLabel: 'Wycofaj',
      onConfirm,
    })

    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('uses Alert.alert on native platforms', () => {
    platformMock.OS = 'android'
    const onConfirm = vi.fn()

    confirmAction({
      title: 'Odwołać wizytę?',
      message: 'Potwierdź.',
      confirmLabel: 'Odwołaj',
      onConfirm,
    })

    expect(alertSpy).toHaveBeenCalledTimes(1)
  })
})
