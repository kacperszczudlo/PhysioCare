import { describe, expect, it } from 'vitest'

import { shouldUseNativeRecaptchaModal } from '@/auth/recaptchaHelper'

describe('shouldUseNativeRecaptchaModal', () => {
  it('returns false on web even when siteKey is configured', () => {
    expect(shouldUseNativeRecaptchaModal('web', '6LeF9-AtAAAAAEAx')).toBe(false)
  })

  it('returns true on android/ios when siteKey is configured', () => {
    expect(shouldUseNativeRecaptchaModal('android', '6LeF9-AtAAAAAEAx')).toBe(true)
    expect(shouldUseNativeRecaptchaModal('ios', '6LeF9-AtAAAAAEAx')).toBe(true)
  })

  it('returns false on native when siteKey is empty', () => {
    expect(shouldUseNativeRecaptchaModal('android', '')).toBe(false)
  })
})
