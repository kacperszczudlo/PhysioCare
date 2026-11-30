import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useRecaptcha } from '@/hooks/useRecaptcha'

describe('useRecaptcha', () => {
  it('adds recaptcha-active class on mount and removes it on unmount', () => {
    expect(document.body.classList.contains('recaptcha-active')).toBe(false)

    const { unmount } = renderHook(() => useRecaptcha())
    expect(document.body.classList.contains('recaptcha-active')).toBe(true)

    unmount()
    expect(document.body.classList.contains('recaptcha-active')).toBe(false)
  })
})
