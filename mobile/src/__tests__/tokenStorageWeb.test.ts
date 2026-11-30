import { afterEach, describe, expect, it, vi } from 'vitest'

const { platformMock } = vi.hoisted(() => ({
  platformMock: { OS: 'web' },
}))

vi.mock('react-native', () => ({
  Platform: platformMock,
}))

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}))

import { tokenStorage } from '@/api/tokenStorage'

describe('tokenStorage on Expo Web', () => {
  afterEach(() => {
    platformMock.OS = 'web'
    vi.unstubAllGlobals()
  })

  it('persists access and refresh tokens in localStorage on web', async () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    })

    await tokenStorage.setTokens('access-123', 'refresh-456')

    expect(await tokenStorage.getAccess()).toBe('access-123')
    expect(await tokenStorage.getRefresh()).toBe('refresh-456')

    await tokenStorage.clear()
    expect(await tokenStorage.getAccess()).toBeNull()
    expect(await tokenStorage.getRefresh()).toBeNull()
  })
})
